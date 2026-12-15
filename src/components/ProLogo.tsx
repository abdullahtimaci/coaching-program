import Image from "next/image";

/**
 * timaci.pro lockup for light backgrounds: the heart-8 mark + "timaci.pro" wordmark,
 * matching the sidebar. Built from the mark PNG + live text until an official
 * timaci.pro logo file is supplied.
 */
export function ProLogo({ className = "" }: { className?: string }) {
  return (
    <div className={"pro-logo " + className} role="img" aria-label="timaci.pro">
      <Image src="/brand/mark.png" alt="" width={46} height={39} priority />
      <div>
        <div className="pro-logo-w">timaci<span>.pro</span></div>
        <div className="pro-logo-t">LOVE, STRUCTURED.</div>
      </div>
    </div>
  );
}
