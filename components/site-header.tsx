"use client";

import Image from "next/image";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {brand,industries} from "@/lib/catalogue";
import {Icon} from "./site-icon";

type MegaLink={label:string;href:string;icon?:string};
type MegaGroup={title:string;links:MegaLink[]};
type MegaAction={title:string;href:string;action:string;icon:string;kicker?:string};
type MegaFeature={title:string;href:string;action:string;image:string;video?:boolean};
type NavItem={
 key:string;
 label:string;
 href:string;
 layout?:"standard"|"wide"|"editorial";
 groupPlacement?:"left"|"middle";
 mobileDirect?:boolean;
 intro:{title:string;action:string;icon:string};
 groups?:MegaGroup[];
 actions?:MegaAction[];
 highlight?:MegaAction;
 contact?:{title:string;phone:string;email:string};
 featuredTitle?:string;
 featured?:MegaFeature[];
};

const systemLinks:MegaLink[]=[
 {label:"Bulk Material",href:"/products?system=Bulk%20Material",icon:"bulk"},
 {label:"Dust Collector",href:"/products?system=Dust%20Collector",icon:"dust"},
 {label:"Pneumatic Conveying",href:"/products?system=Pneumatic%20Conveying",icon:"conveying"},
];
const industryLinks:MegaLink[]=["pet-food-industry","chemical-industry","food-industry","plastics-industry","construction-industry","pharmaceutical-cosmetics-industry"].map(slug=>{
 const item=industries.find(industry=>industry.slug===slug)!;
 return {label:item.name,href:`/solutions/${item.slug}`,icon:item.icon};
});

const navigation:NavItem[]=[
 {
  key:"valves",label:"Valves",href:"/products",groupPlacement:"middle",
  intro:{title:"Browse our Valves",action:"See all valves",icon:"grid"},
  actions:[
   {title:"Request rotary valve technical drawings",href:"/resources/technical-drawings",action:"Select a valve",icon:"downloadAlt"},
   {title:"Size your valve in 3 easy steps",href:"/sizing",action:"Try the sizing tool",icon:"sizing"},
  ],
  groups:[
   {title:"By Industry",links:industryLinks},
   {title:"By System",links:systemLinks},
   {title:"By Type",links:[{label:"Rotary Airlock",href:"/products?type=Rotary%20Airlock"},{label:"Dust Collector",href:"/products?type=Dust%20Collector"},{label:"Diverter",href:"/products?type=Diverter"}]},
  ],
  featuredTitle:"Featured Valves",
  featured:[
   {title:'12-inch Multi-Port Series',href:"/products/12-inch-multi-port-series",action:"See the valve",image:"/media/valve-26.webp"},
   {title:"MD Series with Quick-Clean",href:"/products/md-series-with-quick-clean",action:"See the valve",image:"/media/valve-05.webp"},
  ],
 },
 {
  key:"options",label:"Valve Options",href:"/options",
  intro:{title:"Browse our Options",action:"See all options",icon:"grid"},
  groups:[{title:"Types of Rotary Valve Options",links:[{label:"Rotors",href:"/options?category=Rotors"},{label:"Kits",href:"/options?category=Kits"},{label:"Accessories",href:"/options?category=Accessories"},{label:"Conveying Equipment",href:"/options?category=Conveying%20Equipment"}]}],
  actions:[
   {title:"Your rotary valve accessory guide",kicker:"Blog",href:"/blog/which-parts-of-a-rotary-valve-are-customizable",action:"Read the blog",icon:"document"},
   {title:"Explore rotor styles",kicker:"Options",href:"/options",action:"Browse options",icon:"downloadAlt"},
   {title:"How material flows through a rotor",kicker:"Resources",href:"/resources",action:"Browse resources",icon:"document"},
  ],
  featuredTitle:"Featured Options",
  featured:[
   {title:"Flex Tip Style Rotor",href:"/options/flex-tip-style-rotor",action:"See the rotor",image:"/media/rotor-02.webp"},
   {title:"Reduced Volume Rotor",href:"/options/reduced-volume-rotor",action:"See the rotor",image:"/media/rotor-07.webp"},
  ],
 },
 {
  key:"models",label:"Product Gallery",href:"/models",layout:"wide",mobileDirect:true,
  intro:{title:"Browse valve images",action:"Visit the product gallery",icon:"model"},
  featuredTitle:"Featured Products",
  featured:[
   {title:"MD Series with Quick-Clean",href:"/products/md-series-with-quick-clean",action:"View product",image:"/media/valve-05.webp"},
   {title:"CI Series",href:"/products/airlock-ci-series",action:"View product",image:"/media/valve-02.webp"},
   {title:"XTR-CI Series",href:"/products/xtr-ci-series",action:"View product",image:"/media/valve-06.webp"},
   {title:"BT Series",href:"/products/bt-series",action:"View product",image:"/media/valve-14.webp"},
  ],
 },
 {
  key:"about",label:"About Us",href:"/about",
  intro:{title:"See what makes our company tick",action:"Read about Dongxin",icon:"grid"},
  groups:[{title:"About Dongxin",links:[{label:"The Company",href:"/about#company"},{label:"The People",href:"/about#people"},{label:"The Facilities",href:"/about#facilities"},{label:"Application Articles",href:"/blog"},{label:"Careers",href:"/careers"}]}],
  highlight:{title:"Learn about careers at Dongxin",kicker:"Careers",href:"/careers",action:"Work with us",icon:"person"},
  actions:[
   {title:"Strong roots in material conveying",kicker:"The Company",href:"/about#company",action:"Learn about us",icon:"play"},
   {title:"First-rate talent here to help you",kicker:"The People",href:"/about#people",action:"Meet our people",icon:"sizing"},
   {title:"Equipped to build high-quality valves",kicker:"The Facilities",href:"/about#facilities",action:"See where we work",icon:"support"},
  ],
  featuredTitle:"Company Information",
  featured:[{title:"Learn about Dongxin",href:"/about",action:"Read more",image:"/media/workshop-hero.webp"}],
 },
 {
  key:"resources",label:"Resources",href:"/resources",
  intro:{title:"Browse our resource library",action:"See all resources",icon:"grid"},
  groups:[
   {title:"Request Documents",links:[{label:"Product Datasheets",href:"/resources/downloads"},{label:"Technical Drawings",href:"/resources/technical-drawings"}]},
   {title:"Glossary",links:[{label:"All Terms",href:"/resources/glossary"},{label:"Valves",href:"/resources/glossary"},{label:"Parts",href:"/resources/glossary"},{label:"Materials",href:"/resources/glossary"}]},
  ],
  actions:[
   {title:"Browse technical resources",href:"/resources",action:"View resources",icon:"document"},
   {title:"Size your valve in 3 easy steps",href:"/sizing",action:"Try the sizing tool",icon:"sizing"},
   {title:"Technical answers for your application",href:"/support",action:"View support resources",icon:"support"},
  ],
  featuredTitle:"Featured Resources",
  featured:[
   {title:"Explore rotary valve components",href:"/resources/glossary",action:"Read glossary",image:"/media/rotor-01.webp"},
   {title:"Quick-clean valve configurations",href:"/products/md-series-with-quick-clean",action:"View product",image:"/media/valve-05.webp"},
  ],
 },
 {
  key:"blog",label:"Blog",href:"/blog",layout:"editorial",
  intro:{title:"Visit our blog",action:"Visit the blog",icon:"grid"},
  groups:[
   {title:"Blog",links:[{label:"All Articles",href:"/blog"},{label:"Quick Cleaning",href:"/blog?category=Quick%20Cleaning"},{label:"Customization",href:"/blog?category=Customization"},{label:"Maintenance",href:"/blog?category=Maintenance"}]},
   {title:"FAQs",links:[{label:"All FAQs",href:"/support?category=FAQs"},{label:"Technical Support",href:"/support?category=FAQs"},{label:"Safety",href:"/support?category=FAQs"},{label:"Reliability",href:"/support?category=FAQs"}]},
  ],
  featuredTitle:"Recent Blogs",
  featured:[
   {title:"Where can you use a quick-cleaning rotary valve?",href:"/blog/where-can-you-use-a-quick-cleaning-rotary-valve",action:"Read more",image:"/media/valve-05.webp"},
   {title:"Which parts of a rotary valve are customizable?",href:"/blog/which-parts-of-a-rotary-valve-are-customizable",action:"Read more",image:"/media/rotor-06.webp"},
   {title:"How to choose a rotor for your application",href:"/blog/how-to-choose-a-rotor-for-your-application",action:"Read more",image:"/media/rotor-02.webp"},
   {title:"A closer look at rotary valve maintenance",href:"/blog/a-closer-look-at-rotary-valve-maintenance",action:"Read more",image:"/media/valve-06.webp"},
  ],
 },
 {
  key:"support",label:"Tech Support",href:"/support",
  intro:{title:"Visit our tech support section",action:"View tech support",icon:"grid"},
  groups:[{title:"Tech Support Sections",links:[{label:"Videos",href:"/support?category=Videos"},{label:"Technical Drawings",href:"/support?category=Tech%20Drawings"},{label:"FAQs",href:"/support?category=FAQs"},{label:"Articles",href:"/support?category=Articles"}]}],
  contact:{title:"Contact our tech support team",phone:"Talk to our team",email:"Send an inquiry"},
  actions:[
   {title:"Request rotary valve technical drawings",href:"/resources/technical-drawings",action:"Select a valve",icon:"downloadAlt"},
   {title:"How is a high quality valve made?",href:"/blog",action:"Read the blog",icon:"question"},
   {title:"Our most common questions, answered",href:"/support?category=FAQs",action:"Browse FAQs",icon:"support"},
  ],
  featuredTitle:"Featured Support",
  featured:[{title:"Find the right configuration",href:"/support",action:"Browse support",image:"/media/valve-19.webp"}],
 },
];

function MenuIntro({item,close}:{item:NavItem;close:()=>void}){
 return <Link className="mega-intro" href={item.href} onClick={close}><span className="mega-icon mega-icon-solid"><Icon name={item.intro.icon}/></span><span><b>{item.intro.title}</b><small>{item.intro.action} <Icon name="right"/></small></span></Link>;
}

function MenuGroups({groups=[],close}:{groups?:MegaGroup[];close:()=>void}){
 return <div className="mega-groups">{groups.map(group=><section key={group.title}><strong>{group.title}</strong><div className="mega-link-grid">{group.links.map(link=><Link href={link.href} key={`${group.title}-${link.label}`} onClick={close}>{link.icon?<span className={`mega-mini-icon mega-mini-icon-${link.icon}`}><Icon name={link.icon}/></span>:null}<span>{link.label}</span></Link>)}</div></section>)}</div>;
}

function MenuActions({actions=[],close}:{actions?:MegaAction[];close:()=>void}){
 return <div className="mega-actions" data-desktop-only="true">{actions.map(action=><Link href={action.href} className="mega-action" key={action.title} onClick={close}><span className="mega-icon"><Icon name={action.icon}/></span><span>{action.kicker?<small className="mega-kicker">{action.kicker}</small>:null}<b>{action.title}</b><small>{action.action} <Icon name="right"/></small></span></Link>)}</div>;
}

function FeaturedCards({title,items=[],wide=false,close}:{title?:string;items?:MegaFeature[];wide?:boolean;close:()=>void}){
 return <div className={`mega-featured ${wide?"mega-featured-wide":""}`} data-desktop-only="true"><div className="mega-featured-heading"><Icon name="star"/>{title}</div><div className="mega-featured-cards">{items.map(item=><Link href={item.href} className="mega-feature-card" key={item.title} onClick={close}><span className="mega-feature-image"><Image src={item.image} alt="" fill sizes={wide?"20vw":"14vw"}/>{item.video?<span className="mega-play"><Icon name="play"/></span>:null}</span><b>{item.title}</b><small>{item.action} <Icon name="right"/></small></Link>)}</div></div>;
}

function MegaMenu({item,close}:{item:NavItem;close:()=>void}){
 const groupsLeft=item.groupPlacement!=="middle";
 const wide=item.layout==="wide"||item.layout==="editorial";
 return <div className={`mega-menu mega-menu-${item.layout??"standard"}`}>
  <div className="mega-column mega-column-left">
   <MenuIntro item={item} close={close}/>
   {groupsLeft?<MenuGroups groups={item.groups} close={close}/>:null}
   {item.highlight?<Link className="mega-highlight" href={item.highlight.href} onClick={close}><span className="mega-icon"><Icon name={item.highlight.icon}/></span><span><small className="mega-kicker">{item.highlight.kicker}</small><b>{item.highlight.title}</b><small>{item.highlight.action} <Icon name="right"/></small></span></Link>:null}
   {item.contact?<div className="mega-contact"><strong>{item.contact.title}</strong><div><Link href="/contact" onClick={close}><Icon name="phone"/><span>{item.contact.phone}</span></Link><Link href="/contact" onClick={close}><Icon name="email"/><span>{item.contact.email}</span></Link></div></div>:null}
   {!groupsLeft?<MenuActions actions={item.actions} close={close}/>:null}
  </div>
  {!wide?<div className={`mega-column ${item.groupPlacement==="middle"?"mega-column-groups":"mega-column-actions"}`}>{item.groupPlacement==="middle"?<MenuGroups groups={item.groups} close={close}/>:<MenuActions actions={item.actions} close={close}/>}</div>:null}
  <div className={`mega-column mega-column-featured ${wide?"mega-column-wide":""}`}><FeaturedCards title={item.featuredTitle} items={item.featured} wide={wide} close={close}/></div>
 </div>;
}

export function SiteHeader() {
  const path = usePathname();
  const [submenu, setSubmenu] = useState<{ key: string; hover: boolean } | null>(null);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [compact, setCompact] = useState(false);
  const [contrast, setContrast] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);

  function close() {
    setMenu(false);
    setSearch(false);
    setSubmenu(null);
  }

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 90);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", contrast);
    return () => document.documentElement.classList.remove("high-contrast");
  }, [contrast]);

  useEffect(() => {
    document.body.classList.toggle("mobile-menu-open", menu);
    return () => document.body.classList.remove("mobile-menu-open");
  }, [menu]);

  useEffect(() => { close(); }, [path]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 901px)");
    const closeOutside = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) close();
    };
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, []);

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && (menu || search || submenu)) {
      event.preventDefault();
      const trigger = menu ? mobileToggle.current :
        search ? searchToggle.current :
        headerRef.current?.querySelector<HTMLButtonElement>('[aria-controls="submenu-' + submenu?.key + '"]');
      close();
      trigger?.focus();
      return;
    }
    if (event.key !== "Tab" || !menu) return;
    const header = headerRef.current;
    if (!header) return;
    const controls = Array.from(header.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input"))
      .filter(control => control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first && last) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last && first) {
      event.preventDefault();
      first.focus();
    }
  }

  return <>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <header
      ref={headerRef}
      className={compact ? "site-header is-compact" : "site-header"}
      data-overlay={Boolean(menu || search || submenu) || undefined}
      onKeyDown={handleKeyDown}
    >
      <Link href="/" className="brand" aria-label={brand.name + " home"} onClick={close}>
        <strong>{brand.shortName}</strong><span>{brand.descriptor}</span>
      </Link>
      <nav className="utility-nav" aria-label="Site tools">
        <button type="button" aria-label="Toggle high contrast" aria-pressed={contrast} onClick={() => setContrast(value => !value)}><Icon name="contrast"/></button>
        <Link href="/contact/representatives" onClick={close}>Locate a Rep</Link>
        <Link href="/quote" onClick={close}>Request a Quote</Link>
        <Link href="/contact" onClick={close}>Contact Us</Link>
        <Link className="utility-contact" href="/contact" onClick={close}><Icon name="phone"/> TALK TO OUR TEAM</Link>
      </nav>
      <div className="header-actions">
        <Link className="mobile-contact" href="/contact" aria-label="Contact our team" onClick={close}><Icon name="phone"/></Link>
        <button ref={searchToggle} className="search-toggle" type="button" aria-label={search ? "Close search" : "Open search"} aria-expanded={search} aria-controls="header-search"
          onClick={() => { setSearch(value => !value); setMenu(false); setSubmenu(null); }}>
          <Icon name={search ? "close" : "search"}/>
        </button>
        <button ref={mobileToggle} className="menu-toggle" type="button" aria-label={menu ? "Close navigation" : "Open navigation"} aria-expanded={menu} aria-controls="main-navigation"
          onClick={() => { setMenu(value => !value); setSearch(false); setSubmenu(null); }}>
          <Icon name={menu ? "close" : "menu"}/>
        </button>
      </div>
      <nav id="main-navigation" className={menu ? "primary-nav is-open" : "primary-nav"} aria-label="Main navigation">
        {navigation.map(item => {
          const open = submenu?.key === item.key;
          const active = path === item.href || path.startsWith(item.href + "/");
          return <div
            className={["nav-item", "nav-item-" + item.key, open && "submenu-open", item.mobileDirect && "nav-item-mobile-direct"].filter(Boolean).join(" ")}
            key={item.key}
            onPointerEnter={event => {
              if (!item.mobileDirect && event.pointerType === "mouse" && window.matchMedia("(min-width: 901px)").matches) {
                setSubmenu(current => current?.key === item.key ? current : { key: item.key, hover: true });
              }
            }}
            onPointerLeave={() => setSubmenu(current => current?.key === item.key && current.hover ? null : current)}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget) && window.matchMedia("(min-width: 901px)").matches) {
                setSubmenu(current => current?.key === item.key && !current.hover ? null : current);
              }
            }}
          >
            <Link href={item.href} onClick={close} className={active ? "active" : undefined} aria-current={path === item.href ? "page" : undefined}>
              <span className="nav-label">{item.label}</span>
            </Link>
            {!item.mobileDirect && <>
              <button type="button" className="nav-submenu-toggle" aria-label={"Toggle " + item.label + " submenu"}
                aria-expanded={open} aria-controls={"submenu-" + item.key}
                onClick={() => setSubmenu(current => current?.key === item.key ? null : { key: item.key, hover: false })}>
                <Icon name="down"/>
              </button>
              <div className="nav-dropdown" id={"submenu-" + item.key} inert={!open}>
                <MegaMenu item={item} close={close}/>
              </div>
            </>}
          </div>;
        })}
      </nav>
      {search && <form id="header-search" className="header-search" action="/products" onSubmit={close}>
        <label className="sr-only" htmlFor="global-search">Search the product catalogue</label>
        <input id="global-search" name="q" type="search" placeholder="Search valves by name or application" autoFocus/>
        <button className="button" type="submit"><Icon name="search"/> Search</button>
      </form>}
    </header>
  </>;
}
