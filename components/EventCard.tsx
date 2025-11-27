import Link from "next/link";
import Image from "next/image";
import { EventItem } from "@/lib/constants" 


const EventCard = ({ title, image, slug, location, date, time }: EventItem) => {
    return (
       <Link href={`/news/${slug}`} id="event-card">
         <Image src={image} alt="{title}" width={410} height={300} className="poster"/>
         <div className="flex flex-row gap-2">
           <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
           <p>{location}</p>
           <div className="datetime">
              <Image src="/icons/calendar.svg" alt="date" width={14} height={14}  />
              <p>{date}</p>
                <Image src="/icons/calendar.svg" alt="date" width={14} height={14}  />
              <p>{time}</p>
           </div>
         </div>
         <p className="title">{title}</p>
       </Link>
    )
}

export default EventCard