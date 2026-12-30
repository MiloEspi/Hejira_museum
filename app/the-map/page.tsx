import Cuaderno from "@/components/map/Cuaderno";
import JourneyMap from "@/components/map/JourneyMap";
import SongList from "@/components/map/SongList";
import "@/styles/map.css";

export const metadata = {
  title: "The Map",
  description: "Nine songs and three journeys, 1975 to 1976, stop by stop.",
};

export default function TheMapPage() {
  return (
    <Cuaderno>
      <JourneyMap />
      <SongList />
    </Cuaderno>
  );
}
