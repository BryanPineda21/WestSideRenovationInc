import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { footerCompanyLinks, mailtoHref, siteConfig } from '@/lib/site-config';
import { servicePath, services } from '@/lib/services';

const linkClass =
  'text-blue-200 dark:text-gray-300 hover:text-white dark:hover:text-blue-200 transition-colors duration-300 text-sm';

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 text-white overflow-hidden">
      <div className="absolute inset-0 bg-black/20 dark:bg-black/40"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {/* Company Info */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-6">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-blue-200/20 dark:from-blue-400/20 dark:to-cyan-400/20 rounded-xl blur-sm"></div>
                <Image
                  src={siteConfig.logo.svg}
                  alt=""
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 rounded-xl relative z-10 shadow-lg"
                />
              </div>
              <div>
                <p className="font-black text-lg sm:text-xl bg-gradient-to-r from-white to-blue-200 dark:from-blue-100 dark:to-cyan-200 bg-clip-text text-transparent">
                  WESTSIDE
                </p>
                <p className="text-xs text-blue-200 dark:text-blue-300 font-semibold tracking-wider">RENOVATION INC</p>
              </div>
              <span className="sr-only">{siteConfig.name} home</span>
            </Link>

            <p className="text-blue-100 dark:text-gray-300 leading-relaxed text-sm sm:text-base">
              Transforming spaces in NYC with quality craftsmanship and innovative design solutions since{' '}
              {siteConfig.foundingYear}.
            </p>

            <div className="flex space-x-3">
              <Button
                variant="ghost"
                size="icon"
                asChild
                className="hover:bg-white/10 dark:hover:bg-white/20 text-blue-200 dark:text-blue-300 hover:text-white transition-colors duration-300"
              >
                <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <Instagram className="h-5 w-5" />
                </a>
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-2 h-2 bg-blue-400 dark:bg-blue-500 rounded-full"></div>
              <h2 className="text-lg font-bold text-white dark:text-gray-100">Quick Links</h2>
            </div>
            <ul className="space-y-3">
              {footerCompanyLinks.map((item) => (
                <li key={item.path}>
                  <Link href={item.path} className={`${linkClass} flex items-center group`}>
                    <ArrowRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Services */}
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-2 h-2 bg-cyan-400 dark:bg-cyan-500 rounded-full"></div>
              <h2 className="text-lg font-bold text-white dark:text-gray-100">Our Services</h2>
            </div>
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href={servicePath(service)} className={`${linkClass} flex items-center group`}>
                    <service.icon className="h-3 w-3 mr-2 text-blue-300 dark:text-blue-400" />
                    <span>{service.shortName}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & CTA */}
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-2 h-2 bg-green-400 dark:bg-green-500 rounded-full"></div>
              <h2 className="text-lg font-bold text-white dark:text-gray-100">Get In Touch</h2>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 mt-1 text-blue-300 dark:text-blue-400 flex-shrink-0" />
                <span className="text-blue-200 dark:text-gray-300 text-sm leading-relaxed">
                  New York, NY
                  <br />
                  {siteConfig.serviceArea.short}
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-blue-300 dark:text-blue-400 flex-shrink-0" />
                <a href={siteConfig.phone.href} className={`${linkClass} font-medium`}>
                  {siteConfig.phone.display}
                </a>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-blue-300 dark:text-blue-400 flex-shrink-0" />
                <a href={mailtoHref} className={`${linkClass} break-all`}>
                  {siteConfig.email}
                </a>
              </div>

              <div className="flex items-center space-x-3">
                <Clock className="h-4 w-4 text-blue-300 dark:text-blue-400 flex-shrink-0" />
                <span className="text-blue-200 dark:text-gray-300 text-sm">{siteConfig.hours.display}</span>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-blue-200 dark:text-gray-300 text-sm leading-relaxed">
                Ready to transform your space? Get a free consultation today!
              </p>
              <Button className="w-full bg-blue-700 dark:bg-blue-300 text-white dark:text-black" asChild>
                <Link href="/contact" className="flex items-center justify-center py-2">
                  Get Free Quote
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-blue-700/50 dark:border-gray-600/50">
          <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:justify-between sm:items-center">
            <p className="text-center sm:text-left text-sm text-blue-200 dark:text-gray-300">
              &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
            </p>

            <div className="flex justify-center sm:justify-end items-center space-x-4 text-sm text-blue-200 dark:text-gray-300">
              <span className="flex items-center">
                <span className="w-2 h-2 bg-green-400 dark:bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Licensed &amp; Insured
              </span>
              <span>Serving NYC since {siteConfig.foundingYear}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
