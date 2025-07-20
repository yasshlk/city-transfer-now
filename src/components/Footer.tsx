import { Car, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/20 p-2 rounded-lg">
                <Car className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold">Cyprus Transfer</span>
            </div>
            <p className="text-primary-foreground/80 mb-4">
              Professional airport and city transfer services across Cyprus. 
              Reliable, comfortable, and affordable transportation solutions.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold mb-4">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4" />
                <span>+357 99 123456</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4" />
                <span>info@cyprustransfer.com</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4" />
                <span>Serving all Cyprus</span>
              </div>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold mb-4">Our Services</h3>
            <ul className="space-y-2 text-primary-foreground/80">
              <li>Airport Pickups</li>
              <li>Airport Drop-offs</li>
              <li>City to City Transfers</li>
              <li>24/7 Service</li>
              <li>Professional Drivers</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-8 text-center text-primary-foreground/60">
          <p>&copy; 2024 Cyprus Transfer. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}