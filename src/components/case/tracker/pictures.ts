import arrivedHome from '@/assets/case-studies/school-bus-tracker/app/arrived-home.webp';
import arrivedSchool from '@/assets/case-studies/school-bus-tracker/app/arrived-school.webp';
import attendance from '@/assets/case-studies/school-bus-tracker/app/attendance.webp';
import boy from '@/assets/case-studies/school-bus-tracker/app/boy.svg';
import coin from '@/assets/case-studies/school-bus-tracker/app/coin.svg';
import confirm from '@/assets/case-studies/school-bus-tracker/app/confirm.webp';
import cube from '@/assets/case-studies/school-bus-tracker/app/cube.webp';
import delivery from '@/assets/case-studies/school-bus-tracker/app/delivery.webp';
import driver from '@/assets/case-studies/school-bus-tracker/app/driver.webp';
import driverFace from '@/assets/case-studies/school-bus-tracker/app/driver-face.svg';
import ezpay from '@/assets/case-studies/school-bus-tracker/app/ezpay.svg';
import girl from '@/assets/case-studies/school-bus-tracker/app/girl.svg';
import help from '@/assets/case-studies/school-bus-tracker/app/help.webp';
import map from '@/assets/case-studies/school-bus-tracker/app/map.webp';
import medal from '@/assets/case-studies/school-bus-tracker/app/medal.svg';
import noTrip from '@/assets/case-studies/school-bus-tracker/app/no-trip.webp';
import onboard from '@/assets/case-studies/school-bus-tracker/app/onboard.webp';
import promoCar from '@/assets/case-studies/school-bus-tracker/app/promo-car.webp';
import promoTaxi from '@/assets/case-studies/school-bus-tracker/app/promo-taxi.webp';
import rent from '@/assets/case-studies/school-bus-tracker/app/rent.webp';
import ride from '@/assets/case-studies/school-bus-tracker/app/ride.webp';
import shuttle from '@/assets/case-studies/school-bus-tracker/app/shuttle.webp';
import taxi from '@/assets/case-studies/school-bus-tracker/app/taxi.webp';
import tracker from '@/assets/case-studies/school-bus-tracker/app/tracker.webp';
import van from '@/assets/case-studies/school-bus-tracker/app/van.webp';
import welcome from '@/assets/case-studies/school-bus-tracker/app/welcome.webp';

/**
 * The app's pictures. Those with a van, a person or a thing in them are put
 * together by scripts/tracker-pictures.mjs, the faces and small signs are drawn
 * as vectors after Brama's own screens, and `onboard` is the photograph he used.
 */
export const pictures = {
  arrivedHome,
  arrivedSchool,
  attendance,
  boy,
  coin,
  confirm,
  cube,
  delivery,
  driver,
  driverFace,
  ezpay,
  girl,
  help,
  map,
  medal,
  noTrip,
  onboard,
  promoCar,
  promoTaxi,
  rent,
  ride,
  shuttle,
  taxi,
  tracker,
  van,
  welcome,
};
export type PictureName = keyof typeof pictures;
