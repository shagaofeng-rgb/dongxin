import { productSummaries } from "./catalogue-copy";

export const brand = { name: "Dongxin Machinery", shortName: "DONGXIN", descriptor: "MACHINERY" };
export const industries = [
 {slug:"chemical-industry",name:"Chemical",icon:"chemical",image:"chemical",challenge:"Balance material compatibility, cleaning requirements and dependable flow.",materials:["Pigments","Resins","Detergents","Fertilizers","Additives","Powders"]},
 {slug:"construction-industry",name:"Construction",icon:"construction",image:"construction",challenge:"Handle abrasive bulk materials with a configuration suited to your process.",materials:["Cement","Gypsum","Sand","Limestone","Fly ash","Minerals"]},
 {slug:"food-industry",name:"Food",icon:"food",image:"food",challenge:"Faster cleaning, better sanitation, more efficient bulk material processing, and less mess.",materials:["Flour","Sugar","Wheat & grains","Corn","Nuts and seeds","Coffee"]},
 {slug:"pet-food-industry",name:"Pet Food",icon:"petfood",image:"pet-food",challenge:"Keep ingredients moving while making cleaning and product changeovers practical.",materials:["Kibble","Grains","Protein meals","Vitamins","Minerals","Additives"]},
 {slug:"pharmaceutical-cosmetics-industry",name:"Pharmaceutical & Cosmetics",icon:"pharma",image:"pharmaceutical",challenge:"Configure controlled handling for fine powders and sensitive ingredients.",materials:["Powders","Starches","Pigments","Vitamins","Minerals","Ingredients"]},
 {slug:"plastics-industry",name:"Plastics",icon:"plastics",image:"plastics",challenge:"Handle pellets, flakes and regrind with consistent, low-damage transfer.",materials:["Pellets","Regrind","Flakes","Resins","Colorants","Additives"]},
];
export type Industry = typeof industries[number];
export type Product = {slug:string;name:string;category:string;summary:string;applications:string[];materials:string[];image:string;industries:string[];specifications:ProductSpecification[];capacity?:ProductCapacity};
const names = ["AN-X Dust Collector","CI Series","CI Series with Quick-Clean","Sanitary CI with Quick-Clean","XTR-CI Series","MD Series","MD Series with Quick-Clean","Sanitary MD Series with Quick-Clean","XTR-MD Series","12-inch Multi-Port Series","DR-S Series","Aero-Flow Series","DC Series","S-Pellet Series","S-Pellet Series with Quick-Clean","BT Series","SD Series","FT Series","Discharge Trough Feeder Valve Series","Gravity Diverter Valve","CI-RPV Series","Mini 19 Series","Double Flap Series","CDC-CI Series","Sanitary CDC-CI","Micro-Ingredient Valve"];
export const slugify = (value:string) => value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
// Branded renders are excluded; mapped images are temporary layout placeholders.
const previewImageNumber:Record<number,number>={3:5,4:5,7:9,8:9,10:26,15:14,17:2,22:26};
export const products:Product[] = names.map((name,index)=>{
 const slug=index===1?"airlock-ci-series":slugify(name);
 const technical=productTechnicalData[slug];
 if(!technical)throw new Error(`Missing technical data for ${slug}`);
 const construction=technical.specifications.find(spec=>spec.label==="Material of Construction")?.value.toLowerCase()??"";
 return {
 name,slug,
 category:index===0||index===12?"Dust Collector":index===19?"Diverter":"Rotary Airlock",
 summary:productSummaries[slug],
 applications:index===0||index===12?["Dust Collector"]:["Bulk Material","Pneumatic Conveying"],
 materials:[["Cast iron","cast iron"],["Stainless steel","stainless steel"],["Mild steel","mild steel"],["Carbon steel","carbon steel"],["Aluminum","aluminum"]].filter(([,term])=>construction.includes(term)).map(([label])=>label),image:`/media/valve-${String(previewImageNumber[index+1]??index+1).padStart(2,"0")}.webp`,
 industries:index===13||index===14?["Plastics"]:index===3||index===7?["Food","Pet Food","Pharmaceutical & Cosmetics"]:["Chemical","Construction","Food","Pet Food","Plastics"],
 specifications:technical.specifications,
 capacity:technical.capacity
 };
});
export const options=["Closed End Rotor","Open End Rotor","Adjustable Rotor","Flex Tip Style Rotor","Metering Rotor","Helical Rotor","Reduced Volume Rotor","Radius Pocket Rotor","Staggered Pocket Rotor","Bolt-On Serrated Tips Rotor","Shaft Seal Air Purge Kit","Rotor Pocket Air Purge Kit","Zero Speed Switch Kit","Shaft Guard Kit","Discharge Finger Guard","Maintenance Slide Gate","Inlet Shear Protector","Vent Box","Pressure Blower Package","Screw Conveyor","Vacuum Blower Package"].map((name,index)=>({name,slug:slugify(name),category:index<10?"Rotors":index<14?"Kits":index<18?"Accessories":"Conveying Equipment",image:index<10?`/media/rotor-${String(index===3?2:index+1).padStart(2,"0")}.webp`:index<18?"/media/valve-02.webp":"/media/valve-19.webp"}));
export const articles=[
 {"title":"Where should a grain diverter send the last of a silo batch?","category":"Valve Tips","image":"/editorial/where-should-a-grain-diverter-send-the-last-of-a-silo-batch.webp","summary":"A silo clean-out can leave the receiving line waiting for clearance. A second outlet helps only if the last grain has somewhere separate to go."},
 {"title":"Sizing a micro-ingredient valve for small batches","category":"Valve Tips","image":"/editorial/sizing-a-micro-ingredient-valve-for-small-batches.webp","summary":"A mill can meet its hourly target and still struggle with the last few grams of one ingredient. What is the smallest addition on the recipe sheet?"},
 {"title":"Can fan airflow size a dust collector rotary valve?","category":"Valve Tips","image":"/editorial/can-fan-airflow-size-a-dust-collector-rotary-valve.webp","summary":"Two dust collectors on a tender schedule have the same airflow. Before copying the rotary valve size across both lines, find out what comes out of each hopper."},
 {"title":"What to check before a rotary valve leaves the factory","category":"Valve Tips","image":"/editorial/what-to-check-before-a-rotary-valve-leaves-the-factory.webp","summary":"A valve can pass a running test on an open workshop floor and still be awkward to clean once it sits between two columns."},
 {"title":"Where to use a rotary valve on a starch line","category":"Valve Tips","image":"/editorial/where-to-use-a-rotary-valve-on-a-starch-line.webp","summary":"Ask for a starch valve and the mill may send you a hopper drawing. The process engineer may send a pipe drawing for liquid starch."},
 {"title":"Can two rotary valves deliver the same volume at different speeds?","category":"Valve Tips","image":"/editorial/can-two-rotary-valves-deliver-the-same-volume-at-different-speeds.webp","summary":"The stock card says 120 ft³/h. So does the feeder on the second line. Before you put them under one stock code, check the drive speed."},
 {"title":"How much flour passes through a rotary valve in one turn?","category":"Valve Tips","image":"/editorial/how-much-flour-passes-through-a-rotary-valve-in-one-turn.webp","summary":"To check a flour recipe by weight, collect and weigh the output over a known number of rotor turns."},
 {"title":"Which soybean stream will feed the rotary valve?","category":"Valve Tips","image":"/editorial/which-soybean-stream-will-feed-the-rotary-valve.webp","summary":"A bag of whole beans is a poor sample for a valve that will handle material from a dust collector."},
 {"title":"Will the rotary valve rotor clear the column?","category":"Valve Tips","image":"/editorial/will-the-rotary-valve-rotor-clear-the-column.webp","summary":"Ask for a drawing with the service parts fully withdrawn. A valve that fits between the flanges may have no room for maintenance."},
 {"title":"What flow reaches a rotary valve during a feed mill batch?","category":"Valve Tips","image":"/editorial/what-flow-reaches-a-rotary-valve-during-a-feed-mill-batch.webp","summary":"The plant total can hide a short burst of pellets at a single discharge. Time a batch at the outlet where the valve will actually sit."},
 {"title":"Will new DDGS empty from the rotary valve?","category":"Valve Tips","image":"/editorial/will-new-ddgs-empty-from-the-rotary-valve.webp","summary":"A new lot of distillers grains can leave a different amount of material in the rotor pockets. Compare what comes out and what stays behind."},
 {"title":"What size rotary valve does a mill dust collector need?","category":"Valve Tips","image":"/editorial/what-size-rotary-valve-does-a-mill-dust-collector-need.webp","summary":"For a mill dust collector, measure how much material the hopper has to discharge and how quickly it must empty. Mill output alone won’t tell you either figure."},
 {"title":"Where do fish feed pellets break around a rotary valve?","category":"Valve Tips","image":"/editorial/where-do-fish-feed-pellets-break-around-a-rotary-valve.webp","summary":"Compare samples immediately before and after a rotary valve during the same fish feed run. A bag of broken pellets at the end of the line offers few clues."},
 {"title":"How to compare multi-port rotary valve flanges","category":"Valve Tips","image":"/editorial/how-to-compare-multi-port-rotary-valve-flanges.webp","summary":"A 12-inch rotary valve description can refer to several opening lengths. Compare the mating drawings before a mill releases its hopper fabrication order."},
 {"title":"How to size a rotary valve for short corn milling runs","category":"Valve Tips","image":"/editorial/how-to-size-a-rotary-valve-for-short-corn-milling-runs.webp","summary":"A corn mill should divide batch volume by the minutes available for actual transfer. Averaging the batch over an entire shift can hide the peak feed rate."},
 {"title":"Grain mix changes put rotary airlock changeovers to the test","category":"Valve Tips","image":"/editorial/grain-mix-changes-put-rotary-airlock-changeovers-to-the-test.webp","summary":"A mill comparing rotary airlocks should time the full changeover, from the last accepted batch to the first accepted batch of the next recipe."},
 {title:"Where can you use a quick-cleaning rotary valve?",category:"Quick Cleaning",image:"/media/valve-05.webp",summary:"Explore cleaning access and product changeovers across different bulk material applications."},
 {title:"Which parts of a rotary valve are customizable?",category:"Customization",image:"/media/rotor-06.webp",summary:"A practical overview of rotor, housing, sealing and drive choices for your application."},
 {title:"How to choose a rotor for your application",category:"Valve Tips",image:"/media/rotor-02.webp",summary:"Start with the characteristics of your material and the requirements of your production line."},
 {title:"A closer look at rotary valve maintenance",category:"Maintenance",image:"/media/valve-06.webp",summary:"Plan inspection and servicing around the equipment, material and operating conditions."},
 {title:"Material handling in food processing",category:"Food Safety",image:"/media/industry-food.webp",summary:"Consider cleanability, contact surfaces and process requirements when selecting equipment."},
 {title:"Configuring valves for abrasive materials",category:"Durability",image:"/media/industry-construction.webp",summary:"Compare material compatibility, wear components and access for routine maintenance."},
].map(article=>({...article,slug:slugify(article.title)}));
export const resourceTypes=["Datasheets","Technical Drawings","Literature","Videos"];
export const faqs=[
 {question:"How do I choose the right rotary valve?",answer:"Begin with the material, required flow rate, pressure, temperature and installation dimensions. These details help the engineering team narrow down suitable configurations."},
 {question:"What does it mean when a valve is quick-cleaning?",answer:"Quick-cleaning configurations provide easier access to the rotor and internal surfaces. The final cleaning procedure depends on the selected equipment and the material being processed."},
 {question:"Which rotary valve components can be configured?",answer:"Common configuration choices include the housing material, rotor, shaft seals, drive, surface finish and application accessories. Confirm compatibility for your selected model."}
];
import {productTechnicalData,type ProductCapacity,type ProductSpecification} from "./product-technical-data";
