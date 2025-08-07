import { ToolTemplate } from "@/components/ToolTemplate";
import { Unlock } from "lucide-react";

const UnlockPdf = () => {
    const config = {
        title: "Unlock PDF",
        description: "Remove password protection from PDF documents to make them accessible again.",
        inputFormat: "pdf",
        category: "document",
        acceptedFileTypes: ".pdf",
        maxFileSize: 100 * 1024 * 1024, // 100MB
        icon: <Unlock className="w-4 h-4 mr-1" />
    };

    return <ToolTemplate config={config} />;
};

export default UnlockPdf;