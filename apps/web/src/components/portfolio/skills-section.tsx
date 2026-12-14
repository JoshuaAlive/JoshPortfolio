import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { PublicSkillCategory } from '@/lib/api';

export function SkillsSection({ categories }: { categories: PublicSkillCategory[] }) {
  if (categories.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Technical Skills</CardTitle>
          <CardDescription>No public skills are available yet.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <Card key={category.id} className="flex flex-col">
          <CardHeader>
            <CardTitle>{category.name}</CardTitle>
            {category.description ? (
              <CardDescription>{category.description}</CardDescription>
            ) : null}
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {category.skills.map((skill) => (
              <Badge key={skill.id} variant={skill.isFeatured ? 'accent' : 'default'}>
                <span>{skill.name}</span>
                {typeof skill.proficiency === 'number' ? (
                  <span className="opacity-75">· {skill.proficiency}%</span>
                ) : null}
              </Badge>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
