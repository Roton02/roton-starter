import type { Metadata } from 'next';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  Grid,
  Stack,
} from '@/components/ui';
import { ThemeToggle } from '@/features/ui';

export const metadata: Metadata = {
  title: 'Design system',
};

const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;

export default function DesignSystemPage() {
  return (
    <Container className="py-10 sm:py-16">
      <Stack gap={12}>
        <Stack gap={3} className="max-w-prose">
          <h1 className="text-title">Design system</h1>
          <p className="text-muted-foreground">
            Primitives used across the app. Resize the window to see the responsive grid, and switch
            the theme.
          </p>
          <ThemeToggle className="w-fit" />
        </Stack>

        <section aria-labelledby="buttons" className="space-y-4">
          <h2 id="buttons" className="text-lg font-semibold">
            Buttons
          </h2>
          <div className="flex flex-wrap gap-3">
            {variants.map(variant => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        <section aria-labelledby="badges" className="space-y-4">
          <h2 id="badges" className="text-lg font-semibold">
            Badges
          </h2>
          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral">Neutral</Badge>
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="danger">Danger</Badge>
          </div>
        </section>

        <section aria-labelledby="grid" className="space-y-4">
          <h2 id="grid" className="text-lg font-semibold">
            Responsive grid
          </h2>
          <p className="text-sm text-muted-foreground">1 column on phones, 2 from md, 4 from lg.</p>
          <Grid cols={{ base: 1, md: 2, lg: 4 }}>
            {Array.from({ length: 4 }, (_, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>Card {index + 1}</CardTitle>
                  <CardDescription>Cards reflow at each breakpoint.</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </Grid>
        </section>
      </Stack>
    </Container>
  );
}
