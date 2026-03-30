import fs from "fs";
import path from "path";
import ReactMarkdown from "react-markdown";
import { ProtectedExam } from "@/components/ProtectedExam";

export default function Home() {
  const mdPath = path.join(process.cwd(), "src/content/final.md");
  const content = fs.readFileSync(mdPath, "utf-8");

  return (
    <div className="min-h-full flex flex-col bg-white dark:bg-zinc-950">
      <main className="flex-1">
        <ProtectedExam>
          <div className="prose prose-zinc dark:prose-invert max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </ProtectedExam>
      </main>
    </div>
  );
}
