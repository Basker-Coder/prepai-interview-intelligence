import { Card } from "@/components/ui/Card";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-zinc-400">{description}</p>
      <Card className="mt-8 text-center text-sm text-zinc-500">
        This module will be implemented in the next development phase.
      </Card>
    </div>
  );
}
