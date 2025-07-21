import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const faqs = [
  {
    question: "Can I cancel a ride?",
    answer: "Yes, you can cancel your booking by contacting us via WhatsApp. We recommend canceling at least 2 hours before your scheduled pickup time."
  },
  {
    question: "Are prices fixed?",
    answer: "Yes, our prices are fixed and transparent. The price shown during booking is the final price you pay, with no hidden fees or surge pricing."
  },
  {
    question: "How do I contact the driver?",
    answer: "After booking, we'll send you the driver's contact details via WhatsApp. You can communicate directly with your assigned driver for any updates or special requests."
  }
];

export default function FAQ() {
  return (
    <section className="py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-primary mb-4">Frequently Asked Questions</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Quick answers to common questions
          </p>
        </div>
        
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-gradient-card border border-border/50 rounded-lg px-6"
              >
                <AccordionTrigger className="hover:no-underline font-semibold">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}