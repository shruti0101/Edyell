import CategoryClient from "./CategoryClient";
import { connectDB } from "@/lib/db";
import Category from "@/models/category";

export default async function CategoryPage({ params }) {
  const { slug } = await params;

  await connectDB();

  const category = await Category.findOne(
    /^[a-f\d]{24}$/i.test(slug)
      ? { $or: [{ slug }, { _id: slug }] }
      : { slug },
  ).lean();

  return (
    <CategoryClient
      slug={slug}
      initialCategoryImage={category?.image || "/prodbg.png"}
    />
  );
}