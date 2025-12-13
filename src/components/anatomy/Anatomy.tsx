import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FrontBody } from './FrontBody';
import { BackBody } from './BackBody';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export const Anatomy = () => {
    const navigate = useNavigate();
    const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
    const [view, setView] = useState<'front' | 'back'>('front');

    const handleMuscleClick = (id: string) => {
        const formattedId = id.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
        console.log("Selected muscle:", id);
        setSelectedMuscle(formattedId);
    };

    return (
        <Card className="w-full max-w-4xl mx-auto border-none shadow-none bg-transparent">
            <CardHeader className="pb-4">
                <CardTitle className="text-2xl font-bold">Muscle Anatomy</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-8 items-start">
                <div className="flex-1 w-full flex flex-col items-center">
                    <div className="w-full max-w-[400px] flex bg-muted rounded-t-xl p-1 gap-1">
                        <Button
                            variant={view === 'front' ? 'default' : 'ghost'}
                            onClick={() => setView('front')}
                            className="flex-1 h-12 rounded-lg"
                        >
                            Front
                        </Button>
                        <Button
                            variant={view === 'back' ? 'default' : 'ghost'}
                            onClick={() => setView('back')}
                            className="flex-1 h-12 rounded-lg"
                        >
                            Back
                        </Button>
                    </div>
                    <div className="w-full max-w-[400px] bg-card rounded-b-xl border border-t-0 p-4 shadow-sm min-h-[500px] flex items-center justify-center relative overflow-hidden">
                        <div className="w-full">
                            {view === 'front' ? (
                                <FrontBody
                                    className="w-full h-auto text-muted-foreground/20"
                                    onClick={handleMuscleClick}
                                />
                            ) : (
                                <BackBody
                                    className="w-full h-auto text-muted-foreground/20"
                                    onClick={handleMuscleClick}
                                />
                            )}
                        </div>
                    </div>
                </div>

                <div className="w-full md:w-64 space-y-4">
                    <div className="bg-card rounded-xl border p-6 shadow-sm">
                        <h3 className="text-sm font-medium text-muted-foreground mb-2">Selected Muscle</h3>
                        {selectedMuscle ? (
                            <div className="space-y-2">
                                <p className="text-2xl font-bold text-primary">{selectedMuscle}</p>
                                <p className="text-sm text-muted-foreground">
                                    Select exercises targeting the {selectedMuscle.toLowerCase()}.
                                </p>
                                <Button
                                    className="w-full mt-4"
                                    onClick={() => {
                                        const muscleId = selectedMuscle.toLowerCase().replace(/ /g, '-');
                                        navigate(`/exercises/${muscleId}`);
                                    }}
                                >
                                    View Exercises
                                </Button>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground/50">
                                <p>Click on a muscle group to see details</p>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
