import { Layout } from "@/components/layout";
import { Anatomy } from "@/components/anatomy/Anatomy";

export default function AnatomyPage() {
    return (
        <Layout>
            <div className="container mx-auto py-8">
                <Anatomy />
            </div>
        </Layout>
    );
}
