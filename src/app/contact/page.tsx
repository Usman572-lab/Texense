import type { Metadata } from "next";
import { PageHeading } from "@/components/Editorial";
import { ContactForm } from "@/components/ContactForm";
export const metadata: Metadata = { title: "Contact" };
export default function Contact() {
  return <main id="main" className="page-width section-space contact-page">
    <PageHeading index="05" label="Contact" title="Have something difficult to build?">Tell us what is complicated about it.</PageHeading>
    <ContactForm/>
  </main>;
}
