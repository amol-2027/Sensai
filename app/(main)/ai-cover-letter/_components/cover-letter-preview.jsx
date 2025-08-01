"use client";

import React, { useState, useEffect } from "react";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Download, Loader2, Edit, Save, Eye } from "lucide-react";
import { toast } from "sonner";

const CoverLetterPreview = ({ content, title = "cover_letter" }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate save operation - you can add actual API call here
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsEditing(false);
      toast.success("Cover letter saved successfully!");
    } catch (error) {
      toast.error("Failed to save cover letter");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditedContent(content);
    setIsEditing(false);
  };

  const generatePDF = async () => {
    try {
      setIsGenerating(true);
      const html2pdf = (await import("html2pdf.js/dist/html2pdf.bundle.min.js"))
        .default;

      const coverLetterElement = document.getElementById("cover-letter-pdf");
      if (!coverLetterElement) {
        toast.error("Could not find cover letter content to download.");
        return;
      }
      const coverLetterHtml = coverLetterElement.innerHTML;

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
            ${coverLetterHtml}
          </body>
        </html>
      `;

      const opt = {
        margin: [15, 15],
        filename: `${title.replace(/\s+/g, "_")}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().from(fullHtml).set(opt).save();
      toast.success("Cover letter PDF downloaded successfully!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF. " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      /* Editor container styles */
      .w-md-editor {
        background-color: white !important;
        border: 1px solid #e5e7eb !important;
      }

      /* Main text container */
      .w-md-editor-content {
        background-color: white !important;
        color: #1f2937 !important;
      }

      /* Text area and input styles */
      .w-md-editor-text-input,
      .w-md-editor-text-area,
      .w-md-editor textarea {
        color: #1f2937 !important;
        background-color: white !important;
        caret-color: #1f2937 !important;
      }

      /* Preview container */
      .w-md-editor-preview {
        max-width: 800px !important;
        margin: 0 auto !important;
        padding: 2rem !important;
        background-color: white !important;
        color: #1f2937 !important;
      }

      /* Text editor container */
      .w-md-editor-text-container {
        max-width: 800px !important;
        margin: 0 auto !important;
        padding: 2rem !important;
        background-color: white !important;
      }

      /* Toolbar styles */
      .w-md-editor-toolbar {
        background-color: white !important;
        border-bottom: 1px solid #e5e7eb !important;
      }

      .w-md-editor-toolbar ul > li > button {
        color: #1f2937 !important;
      }

      .w-md-editor-toolbar ul > li > button:hover {
        background-color: #f3f4f6 !important;
      }

      /* CodeMirror specific styles */
      .CodeMirror, .cm-editor {
        background-color: white !important;
        color: #1f2937 !important;
      }

      .CodeMirror *, .cm-editor * {
        color: #1f2937 !important;
      }

      /* Force text color for all editor elements */
      .w-md-editor-text,
      .w-md-editor-text *,
      .cm-content,
      .cm-line,
      textarea,
      input {
        color: #1f2937 !important;
      }

      /* Cursor styles */
      .CodeMirror-cursor, .cm-cursor {
        border-left: 2px solid #1f2937 !important;
      }

      /* Text input specific styles */
      .w-md-editor-text-input {
        font-size: 14px !important;
        line-height: 1.5 !important;
        -webkit-text-fill-color: #1f2937 !important;
      }

      /* Override any theme-specific colors */
      [data-color-mode="light"] .w-md-editor,
      [data-color-mode="light"] .w-md-editor-text-input,
      [data-color-mode="light"] .w-md-editor-preview {
        color: #1f2937 !important;
        background-color: white !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [isEditing]);

  return (
    <div className="py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex gap-2">
          {!isEditing ? (
            <Button
              onClick={handleEdit}
              variant="outline"
              className="shadow-sm"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Cover Letter
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="shadow-sm"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
              <Button
                onClick={handleCancelEdit}
                variant="outline"
                className="shadow-sm"
              >
                Cancel
              </Button>
            </div>
          )}
        </div>

        <Button
          onClick={generatePDF}
          disabled={isGenerating}
          className="shadow-sm"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Generating PDF...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </>
          )}
        </Button>
      </div>

      <div className="rounded-lg shadow-lg bg-white">
        <MDEditor
          value={editedContent}
          onChange={setEditedContent}
          preview={isEditing ? "edit" : "preview"}
          height={700}
          data-color-mode="light"
          hideToolbar={!isEditing}
          style={{
            backgroundColor: "white",
            color: "#1f2937",
          }}
          previewOptions={{
            style: {
              backgroundColor: "white",
              color: "#1f2937",
            },
          }}
          textareaProps={{
            style: {
              backgroundColor: "white",
              color: "#1f2937",
            },
          }}
        />
      </div>

      <div className="hidden">
        <div id="cover-letter-pdf">
          <MDEditor.Markdown
            source={editedContent}
            style={{
              background: "white",
              color: "black",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default CoverLetterPreview;
