import { MyLearning } from "@/components/client/my-learning/my-learning";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: `Khoá học của tôi | NevaGiveUp`,
    };
}
export default async function LearningPage() {
    
    return <MyLearning />;
}