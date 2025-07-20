import Header from '@/components/Header';
import BookingForm from '@/components/BookingForm';
import Features from '@/components/Features';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            Book Your Transfer
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Professional, reliable airport and city transfers across Cyprus. 
            Safe, comfortable, and affordable transportation at your fingertips.
          </p>
        </div>
        
        {/* Booking Form */}
        <div className="container mx-auto px-4">
          <BookingForm />
        </div>
      </section>

      <Features />
      <Footer />
    </div>
  );
};

export default Index;
