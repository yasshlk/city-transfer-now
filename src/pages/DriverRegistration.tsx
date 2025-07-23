import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DriverRegistrationForm from '@/components/DriverRegistrationForm';

const DriverRegistration = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <DriverRegistrationForm />
      <Footer />
    </div>
  );
};

export default DriverRegistration;