import { notFound } from "next/navigation";
import ContentPage from "@/components/ContentPage";
import { pages } from "@/lib/content";
export function generateStaticParams(){return pages.map(p=>({page:p.id}))}
export default async function PublicPage({params}:{params:Promise<{page:string}>}){const {page}=await params;if(!pages.some(p=>p.id===page))notFound();return <ContentPage id={page}/>}
