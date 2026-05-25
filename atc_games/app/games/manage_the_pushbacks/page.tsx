import InlineSvg from "@/components/maps/InlineSvg";
import ManageThePushbacksGameV2 from "@/components/maps/ManageThePushbacksGameV2";
import ManageThePushbacks from "@/components/maps/ManageThePushbacksGameV3/ManageThePushbacks";
import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col">
      <ManageThePushbacks
        // className="flex"
        // src={"http://localhost:3000/maps/ord_gates_labeled.svg"}
        // svgStyle={{
        //   width: '100vw',
        //   backgroundColor: "#000"
        // }}
      />
    </div>
  );
}
