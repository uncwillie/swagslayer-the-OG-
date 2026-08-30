import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center space-y-6">
      <h1 className="text-4xl font-bold">Landing Page Placeholder</h1>
      <p className="max-w-md text-muted-foreground">
        The original 600-line landing page was accidentally overwritten when pasting the Dashboard layout into "Home.tsx". 
      </p>
      <div className="flex gap-4">
        <Link to="/dashboard" className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium">
          View New Dashboard
        </Link>
      </div>
    </div>
  );
}
