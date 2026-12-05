import {
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  Grid,
  Stack,
} from '@/components/ui';
import { BackendHealth } from '@/features/health';

const features = [
  {
    title: 'Feature folders',
    body: 'Each feature owns its state, API and components behind one public index.',
  },
  {
    title: 'Redux Toolkit',
    body: 'Typed store with a per-request factory, plus RTK Query for server data.',
  },
  {
    title: 'Design tokens',
    body: 'Colours, radius and type live in one stylesheet, with light and dark themes.',
  },
];

export default function Home() {
  return (
    <Container className="py-10 sm:py-16">
      <Stack gap={12}>
        <Stack gap={4} className="max-w-prose">
          <Badge tone="neutral" className="w-fit">
            Starter
          </Badge>
          <h1 className="text-display">Frontend is ready</h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Next.js, TypeScript, Tailwind CSS and Redux, with a folder structure and component
            system built to scale.
          </p>
        </Stack>

        <Grid cols={{ base: 1, md: 2, lg: 3 }}>
          {features.map(feature => (
            <Card key={feature.title}>
              <CardHeader>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </Grid>

        <section aria-labelledby="backend-heading" className="max-w-xl">
          <h2 id="backend-heading" className="sr-only">
            Backend status
          </h2>
          <BackendHealth />
        </section>
      </Stack>
    </Container>
  );
}
