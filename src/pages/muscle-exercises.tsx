import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout";
import { DrillCard } from "@/components/drill-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Demo data for Inner Thigh
const innerThighDrills = [
    {
        title: "Lying Adductor Raise",
        videoUrl: "https://res.cloudinary.com/dg8zbx8ja/video/upload/v1765652421/Exercises/Lying_Adductor_Raise.mp4",
        thumbnailUrl: "https://res.cloudinary.com/dg8zbx8ja/video/upload/v1765652421/Exercises/Lying_Adductor_Raise.jpg"
    }
];

export default function MuscleExercisesPage() {
    const { muscleId } = useParams<{ muscleId: string }>();

    // Normalize ID for display
    const muscleName = muscleId
        ? muscleId.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
        : "Unknown Muscle";

    // Select drills based on muscle ID (normalized to lowercase/dashed)
    const normalizedId = muscleId?.toLowerCase() || "";
    const drills = normalizedId === "inner-thigh" || normalizedId === "adductor" || normalizedId === "inner-thighs"
        ? innerThighDrills
        : [];

    return (
        <Layout>
            <div className="container mx-auto px-4 py-4 md:py-8">
                <div className="mb-6 md:mb-8">
                    <h1 className="text-3xl font-bold mb-2">{muscleName} Exercises</h1>
                    <p className="text-muted-foreground">
                        Targeted drills and exercises for the {muscleName.toLowerCase()}.
                    </p>
                </div>

                {drills.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {drills.map((drill, index) => (
                            <DrillCard
                                key={index}
                                title={drill.title}
                                videoUrl={drill.videoUrl}
                                thumbnailUrl={drill.thumbnailUrl}
                            />
                        ))}
                    </div>
                ) : (
                    <Card className="bg-muted/50 border-dashed">
                        <CardHeader>
                            <CardTitle className="text-center text-muted-foreground">No exercises found</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-muted-foreground/70 pb-8">
                            We haven't added specific drills for this muscle group yet.
                            <br />
                            Check back soon!
                        </CardContent>
                    </Card>
                )}
            </div>
        </Layout>
    );
}
