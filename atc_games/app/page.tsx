import InlineSvg from "@/components/maps/InlineSvg";
import OHareChicagoGateMapClient from "@/components/maps/OHareChicagoGateMapClient";
import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col">
      <OHareChicagoGateMapClient 

        className="flex"
        src={"http://localhost:3000/maps/ord_gates_labeled.svg"}
        svgStyle={{
          width: '100vw',
          backgroundColor: "#000"
        }}
      />
    </div>
  );
}
