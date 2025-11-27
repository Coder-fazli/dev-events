import Link  from "next/link";
import Image  from "next/image";
import { navbarLinks } from "@/lib/constants"; // путь подправь под свой проект

const Navbar = () => {
    return (
        <header>
         <nav>
            <Link href='/' className="logo">
                   <Image src="/icons/logo.png" alt="arrow-down" width={23} height={24} />
               <p>Dev Event</p>
            </Link>

        <ul>
          {navbarLinks.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>

         </nav>
        </header>
    )
}

export default Navbar