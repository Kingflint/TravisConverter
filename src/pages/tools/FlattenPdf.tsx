import { ToolTemplate } from "@/components/ToolTemplate";
import { Layers } from "lucide-react";

const FlattenPdf = () => {
    const config = {
        title: "Flatten PDF",
        description: "Flatten PDF forms and annotations to make them non-editable and permanent.",
        inputFormat: "pdf",
        category: "document",
        acceptedFileTypes: ".pdf",
        maxFileSize: 100 * 1024 * 1024, // 100MB
        icon: <Layers className="w-4 h-4 mr-1" />
    };

    return <ToolTemplate config={config} />;
};

export default FlattenPdf;