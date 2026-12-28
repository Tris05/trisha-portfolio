import { notFound } from "next/navigation";
import AdminWorkspace from "@/components/AdminWorkspace";
import { pages } from "@/lib/content";
export default async function AdminPageEditor({params}:{params:Promise<{pageId:string}>}){const {pageId}=await params;if(!pages.some(p=>p.id===pageId))notFound();return <AdminWorkspace pageId={pageId}/>}
