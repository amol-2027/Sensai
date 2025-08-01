import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCoverLetter } from "@/actions/cover-letter";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function EditCoverLetterPage({ params }) {
  const { id } = await params;
  const coverLetter = await getCoverLetter(id);

  return (
    <div className="container mx-auto py-6 max-w-5xl">
      <div className="flex flex-col space-y-2">
        <Link href="/ai-cover-letter">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Cover Letters
          </Button>
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <h1 className="text-5xl md:text-6xl font-bold gradient-title text-center md:text-left">
            {coverLetter?.jobTitle} at {coverLetter?.companyName}
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <CoverLetterPreview
          content={coverLetter?.content}
          title={`${coverLetter?.jobTitle}_${coverLetter?.companyName}_Cover_Letter`}
        />
      </div>
    </div>
  );
}
