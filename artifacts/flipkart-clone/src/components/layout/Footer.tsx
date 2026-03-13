import { Link } from "wouter";
import { Package, HelpCircle, TrendingUp, Gift } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#172337] text-white pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mb-8 text-sm">
        <div>
          <h4 className="text-[#878787] font-semibold mb-4 text-xs uppercase">ABOUT</h4>
          <ul className="space-y-2 font-medium text-white/90">
            <li><Link href="/">Contact Us</Link></li>
            <li><Link href="/">About Us</Link></li>
            <li><Link href="/">Careers</Link></li>
            <li><Link href="/">FlipStore Stories</Link></li>
            <li><Link href="/">Press</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="text-[#878787] font-semibold mb-4 text-xs uppercase">HELP</h4>
          <ul className="space-y-2 font-medium text-white/90">
            <li><Link href="/">Payments</Link></li>
            <li><Link href="/">Shipping</Link></li>
            <li><Link href="/">Cancellation & Returns</Link></li>
            <li><Link href="/">FAQ</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="text-[#878787] font-semibold mb-4 text-xs uppercase">CONSUMER POLICY</h4>
          <ul className="space-y-2 font-medium text-white/90">
            <li><Link href="/">Return Policy</Link></li>
            <li><Link href="/">Terms Of Use</Link></li>
            <li><Link href="/">Security</Link></li>
            <li><Link href="/">Privacy</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[#878787] font-semibold mb-4 text-xs uppercase">SOCIAL</h4>
          <ul className="space-y-2 font-medium text-white/90">
            <li><Link href="/">Facebook</Link></li>
            <li><Link href="/">Twitter</Link></li>
            <li><Link href="/">YouTube</Link></li>
          </ul>
        </div>

        <div className="col-span-2 lg:border-l border-[#454d5e] lg:pl-8">
          <h4 className="text-[#878787] font-semibold mb-4 text-xs uppercase">Mail Us:</h4>
          <p className="text-white/80 leading-relaxed text-xs">
            FlipStore Internet Private Limited,<br/>
            Buildings Alyssa, Begonia &<br/>
            Clove Embassy Tech Village,<br/>
            Outer Ring Road, Devarabeesanahalli Village,<br/>
            Bengaluru, 560103,<br/>
            Karnataka, India
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 border-t border-[#454d5e] pt-6 flex flex-wrap justify-between items-center text-sm gap-4">
        <div className="flex items-center gap-2 text-white/90"><Package className="w-4 h-4 text-yellow-400" /> Become a Seller</div>
        <div className="flex items-center gap-2 text-white/90"><TrendingUp className="w-4 h-4 text-yellow-400" /> Advertise</div>
        <div className="flex items-center gap-2 text-white/90"><Gift className="w-4 h-4 text-yellow-400" /> Gift Cards</div>
        <div className="flex items-center gap-2 text-white/90"><HelpCircle className="w-4 h-4 text-yellow-400" /> Help Center</div>
        <div className="text-white/80">© 2007-2025 FlipStore.com</div>
      </div>
    </footer>
  );
}
