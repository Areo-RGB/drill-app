import { Layout } from "@/components/layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const drillItems = [
  { title: "Pitch-Measure", description: "Interactive soccer pitch measurement tool for precise distance calculations" },
  { title: "Mobility", description: "Hip mobility exercises for abductor and adductor muscle groups" },
  { title: "Directional Drilling", description: "Advanced directional drilling for oil and gas exploration" },
  { title: "Well Drilling", description: "Water well drilling for residential and commercial properties" },
  { title: "Diamond Drilling", description: "Specialized diamond drilling for hard rock formations" },
  { title: "Horizontal Drilling", description: "Horizontal directional drilling for utilities and pipelines" },
  { title: "Geothermal Drilling", description: "Sustainable geothermal energy drilling solutions" },
  { title: "Foundation Drilling", description: "Deep foundation drilling for construction projects" },
  { title: "Exploration Drilling", description: "Mineral exploration and resource assessment drilling" },
];

export function LandingPage() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-6 md:py-16">
        <div className="text-center mb-6 md:mb-12">
          <h1 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">
            Welcome to Drill App
          </h1>
          <p className="text-base md:text-xl text-muted-foreground">
            Your comprehensive drilling solution starts here.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {drillItems.map((item, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{item.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}