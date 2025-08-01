"use client";

import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  Download,
  Edit,
  Loader2,
  Monitor,
  Save,
  Sparkles,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resumeSchema } from "../../../lib/schema";
import { z } from "zod";
import useFetch from "@/hooks/use-fetch";
import { Input } from "@/components/ui/input";
import { saveResume } from "@/actions/resume";
import { Textarea } from "@/components/ui/textarea";
import EntryForm from "./entry-form";
import { useUser } from "@clerk/nextjs";
import MDEditor from "@uiw/react-md-editor";
import { toast } from "sonner";

const entriesToMarkdown = (entries, title) => {
  if (!entries || entries.length === 0) return "";

  const markdownEntries = entries
    .map(
      (entry) => `### ${entry.title} at ${entry.organization}
*${entry.startDate} - ${entry.current ? "Present" : entry.endDate}*

${entry.description}`
    )
    .join("\n");

  return `## ${title}

${markdownEntries}`;
};

const ResumeBuilder = ({ initialContent }) => {
  const [activeTab, setActiveTab] = useState("edit");
  const [resumeMode, setResumeMode] = useState("preview");
  const [previewContent, setPreviewContent] = useState("");
  const { user } = useUser();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isImprovingSummary, setIsImprovingSummary] = useState(false);

  // Handle initial content after mounting
  useEffect(() => {
    if (initialContent) {
      setPreviewContent(initialContent);
    }
  }, [initialContent]);

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      contactInfo: {},
      summary: "",
      skills: "",
      experience: [],
      education: [],
      projects: [],
    },
  });

  const {
    loading: isSaving,
    fn: saveResumeFn,
    data: savedResume,
    error: saveError,
  } = useFetch(saveResume);

  const formValues = watch();

  useEffect(() => {
    setIsMounted(true);
    if (initialContent) setActiveTab("preview");
  }, [initialContent]);

  useEffect(() => {
    if (activeTab === "edit") {
      const newContent = getCombinedContent();
      setPreviewContent(newContent ? newContent : initialContent);
    }
  }, [formValues, activeTab]);

  const getContactMarkdown = () => {
    const { contactInfo } = formValues;
    const parts = [];

    if (contactInfo.email) parts.push(`📧 ${contactInfo.email}`);
    if (contactInfo.mobile) parts.push(`📱 ${contactInfo.mobile}`);
    if (contactInfo.linkedin)
      parts.push(`🌐 [LinkedIn](${contactInfo.linkedin})`);
    if (contactInfo.twitter) parts.push(`🐦 [Twitter](${contactInfo.twitter})`);

    const userName = isMounted ? user?.fullName || "Your Name" : "Your Name";
    return parts.length > 0
      ? `## <div align="center"><div>${userName}</div>\n<div align="center">${parts.join(
          " | "
        )}</div>\n</div>`
      : "";
  };

  const getCombinedContent = () => {
    const { summary, skills, experience, education, projects } = formValues;

    return [
      getContactMarkdown(),
      summary && `## Professional Summary\n\n${summary}`,
      skills && `## Skills\n\n${skills}`,
      entriesToMarkdown(experience, "Work Experience"),
      entriesToMarkdown(education, "Education"),
      entriesToMarkdown(projects, "Projects"),
    ]
      .filter(Boolean)
      .join("\n\n");
  };

  useEffect(() => {
    if (savedResume && !isSaving) {
      toast.success("Resume saved successfully!");
    } else if (saveError) {
      toast.error(saveError.message || "Failed to save resume");
    }
  }, [savedResume, saveError, isSaving]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      const markdown = getCombinedContent();
      await saveResumeFn(markdown);
    } catch (error) {
      console.error("Save error:", error);
    }
  });

  const improveSummaryWithAI = async () => {
    try {
      setIsImprovingSummary(true);

      const currentSummary = formValues.summary || "";
      const userInfo = {
        name: isMounted ? user?.fullName || "Professional" : "Professional",
        skills: formValues.skills || "",
        experience: formValues.experience || [],
      };

      // Try to use the actual AI improvement function
      try {
        const { improveWithAI } = await import('@/actions/resume');
        const improvedSummary = await improveWithAI({
          current: currentSummary,
          type: "summary"
        });
        
        if (improvedSummary) {
          setValue("summary", improvedSummary, { shouldDirty: true });
          toast.success("Professional summary improved with AI!");
        } else {
          throw new Error("No improvement generated");
        }
      } catch (aiError) {
        console.error("AI improvement failed, using fallback:", aiError);
        
        // Fallback to basic improvement
        const improvedSummary = `Accomplished ${
          userInfo.name
        } with proven expertise in ${
          userInfo.skills
            ? userInfo.skills.split(",").slice(0, 3).join(", ")
            : "technology and innovation"
        }. ${
          userInfo.experience.length > 0
            ? `With ${userInfo.experience.length}+ professional experience${
                userInfo.experience.length > 1 ? "s" : ""
              } in ${
                userInfo.experience[0]?.organization || "leading organizations"
              }, `
            : ""
        }demonstrated ability to drive results and deliver exceptional performance. Passionate about leveraging technical skills and industry knowledge to contribute to organizational success and professional growth.`;

        setValue("summary", improvedSummary, { shouldDirty: true });
        toast.success("Professional summary improved!");
      }
    } catch (error) {
      console.error("AI improvement error:", error);
      toast.error("Failed to improve summary. Please try again.");
    } finally {
      setIsImprovingSummary(false);
    }
  };

  const generatePDF = async () => {
    try {
      setIsGenerating(true);
      const html2pdf = (await import("html2pdf.js/dist/html2pdf.bundle.min.js"))
        .default;

      const resumeContentElement = document.getElementById("resume-pdf");
      if (!resumeContentElement) {
        toast.error("Could not find resume content to download.");
        return;
      }
      const resumeHtml = resumeContentElement.innerHTML;

      const pdfStyles = `
        :root {
          --background: rgb(255, 255, 255) !important;
          --foreground: rgb(37, 37, 37) !important;
          --card: rgb(255, 255, 255) !important;
          --card-foreground: rgb(37, 37, 37) !important;
          --popover: rgb(255, 255, 255) !important;
          --popover-foreground: rgb(37, 37, 37) !important;
          --primary: rgb(52, 52, 52) !important;
          --primary-foreground: rgb(251, 251, 251) !important;
          --secondary: rgb(247, 247, 247) !important;
          --secondary-foreground: rgb(52, 52, 52) !important;
          --muted: rgb(247, 247, 247) !important;
          --muted-foreground: rgb(142, 142, 142) !important;
          --accent: rgb(247, 247, 247) !important;
          --accent-foreground: rgb(52, 52, 52) !important;
          --destructive: rgb(220, 53, 69) !important;
          --border: rgb(235, 235, 235) !important;
          --input: rgb(235, 235, 235) !important;
          --ring: rgb(181, 181, 181) !important;
        }
        body {
          background-color: rgb(255, 255, 255) !important;
          color: rgb(37, 37, 37) !important;
        }
        * {
           color: var(--foreground) !important;
        }
        a { 
          color: #0000EE !important; 
          text-decoration: underline !important; 
        }
      `;

      const fullHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <style>${pdfStyles}</style>
          </head>
          <body>
            ${resumeHtml}
          </body>
        </html>
      `;

      const opt = {
        margin: [15, 15],
        filename: "resume.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().from(fullHtml).set(opt).save();
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF. " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div>
      <div className=" flex flex-col md:flex-row justify-between items-center gap-2">
        <h1 className="font-bold gradient-title text-5xl md:text-6xl">
          Resume Builder
        </h1>
        <div className="space-x-2">
          <Button onClick={onSubmit} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save
              </>
            )}
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating PDF...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download PDF
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="edit">Form</TabsTrigger>
          <TabsTrigger value="preview">Markdown</TabsTrigger>
        </TabsList>
        <TabsContent value="edit">
          <form className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
                <div className="space-y-2">
                  <label className="text-sm  font-medium">Email</label>
                  <Input
                    {...register("contactInfo.email")}
                    type="email"
                    placeholder="your@email.com"
                    error={errors.contactInfo?.email}
                    className="mt-2"
                  />
                  {errors.contactInfo?.email && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mobile Number</label>
                  <Input
                    {...register("contactInfo.mobile")}
                    type="tel"
                    placeholder="+1234567890"
                    className="mt-2"
                  />
                  {errors.contactInfo?.mobile && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.mobile.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">LinkedIn URL</label>
                  <Input
                    {...register("contactInfo.linkedin")}
                    type="url"
                    placeholder="https://linkedin.com/in/yourprofile"
                    error={errors.contactInfo?.linkedin}
                    className="mt-2"
                  />
                  {errors.contactInfo?.linkedin && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.linkedin.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Twitter/X Profile
                  </label>
                  <Input
                    {...register("contactInfo.twitter")}
                    type="url"
                    placeholder="https://twitter.com/your-handle"
                    error={errors.contactInfo?.twitter}
                    className="mt-2"
                  />
                  {errors.contactInfo?.twitter && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.twitter.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Professional Summary</h3>
              <Controller
                name="summary"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="Write a compelling professional summary..."
                    error={errors.summary}
                  />
                )}
              />
              {errors.summary && (
                <p className="text-sm text-red-500">{errors.summary.message}</p>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={improveSummaryWithAI}
                disabled={isImprovingSummary}
                className="w-full"
              >
                {isImprovingSummary ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Improving with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Improve with AI
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Skills</h3>
              <Controller
                name="skills"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="List your key skills..."
                    error={errors.skills}
                  />
                )}
              />
              {errors.skills && (
                <p className="text-sm text-red-500">{errors.skills.message}</p>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Work Experience</h3>
              <Controller
                name="experience"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Experience"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.experience && (
                <p className="text-sm text-red-500">
                  {errors.experience.message}
                </p>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Education</h3>
              <Controller
                name="education"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Education"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.education && (
                <p className="text-sm text-red-500">
                  {errors.education.message}
                </p>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Projects</h3>
              <Controller
                name="projects"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Project"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.projects && (
                <p className="text-sm text-red-500">
                  {errors.projects.message}
                </p>
              )}
            </div>
          </form>
        </TabsContent>
        <TabsContent value="preview">
          <Button
            variant="link"
            type="button"
            className="mb-2"
            onClick={() =>
              setResumeMode(resumeMode === "preview" ? "edit" : "preview")
            }
          >
            {resumeMode === "preview" ? (
              <>
                <Edit className="h-4 w-4 " />
                Edit Resume
              </>
            ) : (
              <>
                <Monitor className="h-4 w-4" />
                Show Preview
              </>
            )}
          </Button>

          {resumeMode !== "preview" && (
            <div className="flex p-3 gap-2 items-center border-2 border-yellow-600 text-yellow-600 rounded mb-2">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-sm">
                You will lose edited markdown if you update the form data.
              </span>
            </div>
          )}

          <div className="border rounded-lg">
            {isMounted && (
              <MDEditor
                value={previewContent}
                onChange={setPreviewContent}
                height={800}
                preview={resumeMode}
              />
            )}
          </div>

          <div className="hidden">
            {isMounted && (
              <div id="resume-pdf">
                <MDEditor.Markdown
                  source={previewContent}
                  style={{
                    background: "white",
                    color: "black",
                  }}
                />
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ResumeBuilder;
