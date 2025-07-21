import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';

const testimonials = [
  {
    text: "Booked in 2 mins. Car was clean and on time.",
    author: "Sarah",
    flag: "🇬🇧"
  },
  {
    text: "Super easy process. Will use again.",
    author: "Alex",
    flag: "🇷🇺"
  },
  {
    text: "Clear prices, kind driver. Thank you!",
    author: "Sophie",
    flag: "🇫🇷"
  }
];

export default function Testimonials() {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-primary mb-4">What Our Customers Say</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Real feedback from satisfied customers
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="bg-gradient-card hover:shadow-card transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex mb-4">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm mb-4 italic">"{testimonial.text}"</p>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{testimonial.flag}</span>
                  <span className="font-semibold">– {testimonial.author}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}