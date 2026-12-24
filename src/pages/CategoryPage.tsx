import { Navigate, useParams } from 'react-router-dom';

const CATEGORY: Record<string, string> = { breakfast: 'Breakfast', chicken: 'Chicken', pasta: 'Pasta', seafood: 'Seafood', vegetarian: 'Vegetarian', dessert: 'Dessert' };

/** Old category addresses open the recipes page with the same filter. */
export default function CategoryPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const category = CATEGORY[slug];
  return <Navigate replace to={category ? `/recipes?category=${category}` : '/recipes'} />;
}
