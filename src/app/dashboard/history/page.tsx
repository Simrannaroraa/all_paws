import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { History } from "lucide-react";

export default function HistoryPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                    Your History
                </h1>
                <p className="text-muted-foreground">
                    A log of all your previous scans and activities.
                </p>
            </div>

             <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline text-xl">Recent Scans</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center h-48 text-center border-2 border-dashed rounded-lg border-border">
                        <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-secondary">
                            <History className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold">No History Yet</h3>
                        <p className="text-sm text-muted-foreground">Your past pet scans and analyses will appear here.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
