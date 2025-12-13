import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MobilityPage() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-6 md:py-16">
        <div className="text-center mb-6 md:mb-12">
          <h1 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">
            Hip Mobility Exercises
          </h1>
          <p className="text-base md:text-xl text-muted-foreground">
            Strengthen and improve mobility in your abductor and adductor muscle groups.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Tabs defaultValue="abductor" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="abductor">Abductor</TabsTrigger>
              <TabsTrigger value="adductor">Adductor</TabsTrigger>
            </TabsList>

            <TabsContent value="abductor" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Abductor Exercises</CardTitle>
                  <CardDescription>
                    Focus on strengthening the muscles that move your leg away from your body's midline.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Side Leg Raises</h3>
                      <p className="text-muted-foreground">Lie on your side and lift your top leg upward while keeping it straight.</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Clamshells</h3>
                      <p className="text-muted-foreground">Lie on your side with knees bent, open and close your top knee like a clamshell.</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Fire Hydrants</h3>
                      <p className="text-muted-foreground">On all fours, lift one leg out to the side like a dog at a fire hydrant.</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Banded Side Steps</h3>
                      <p className="text-muted-foreground">Place a resistance band around your ankles and step side to side.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="adductor" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Adductor Exercises</CardTitle>
                  <CardDescription>
                    Focus on strengthening the muscles that bring your leg toward your body's midline.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Inner Thigh Squeezes</h3>
                      <p className="text-muted-foreground">Squeeze a ball or pillow between your knees while lying on your back.</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Side Lunges</h3>
                      <p className="text-muted-foreground">Step sideways into a lunge, keeping one leg straight and the other bent.</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Sumo Squats</h3>
                      <p className="text-muted-foreground">Stand with feet wide apart and toes pointed outward, lower into a squat.</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Copenhagen Plank</h3>
                      <p className="text-muted-foreground">Side plank with top leg resting on a bench, lift your hips.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}