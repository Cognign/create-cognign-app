export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h2 className="text-xl font-semibold">Page Not Found</h2>
      <p className="text-muted-foreground">Could not find requested resource</p>
    </div>
  );
}