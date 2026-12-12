// SMASH HOUSE — single source of truth for all content
// Prices in Algerian Dinar (DA). Edit here, the whole site updates.
window.DATA = {
  brand: {
    name: "SMASH HOUSE",
    arabic: "سماش هاوس",
    tagline: "Smash burgers, tacos & shakes — Constantine",
    phone: "+213 31 64 25 25",
    phoneHref: "+21331642525",
    instagram: "@smashhouse.dz",
    email: "salam@smashhouse.dz",
  },

  locations: [
    {
      id: "centre",
      name: "Centre-ville",
      arabic: "وسط المدينة",
      address: "14 Rue Larbi Ben M'hidi",
      city: "Constantine 25000, Algérie",
      hours: [["Sat – Thu", "11:00 – 00:00"], ["Friday", "14:00 – 01:00"]],
      note: "Dine-in · Takeaway · 2 min from Pont Sidi M'Cid",
      map: "https://www.google.com/maps?q=Rue+Larbi+Ben+M%27hidi+Constantine+Algeria&output=embed",
      link: "https://maps.google.com/?q=Rue+Larbi+Ben+M%27hidi+Constantine+Algeria",
    },
    {
      id: "ali-mendjeli",
      name: "Ali Mendjeli",
      arabic: "علي منجلي",
      address: "UV 7, Nouvelle Ville Ali Mendjeli",
      city: "El Khroub, Constantine",
      hours: [["Sat – Thu", "11:00 – 00:30"], ["Friday", "14:00 – 01:00"]],
      note: "Drive-thru · Family room · Free parking",
      map: "https://www.google.com/maps?q=Ali+Mendjeli+Constantine+Algeria&output=embed",
      link: "https://maps.google.com/?q=Ali+Mendjeli+Constantine+Algeria",
    },
  ],

  stats: [
    { value: 120000, suffix: "+", label: "burgers smashed since 2022" },
    { value: 4.8, decimals: 1, suffix: "★", label: "on Google — 2,300 reviews" },
    { value: 2, suffix: "", label: "houses in Constantine" },
    { value: 4, suffix: "min", label: "from griddle to your tray" },
  ],

  dishes: [
    // — the 8 plates on the hero tray —
    { id:"smash", name:"Double Smash Cheese", short:"Double Smash", price:950, desc:"Two thin-smashed beef patties, double cheddar, pickles, onions and our house sauce on a toasted potato bun.", img:"assets/hero-smash.jpg", cat:"burgers", tag:"Signature" },
    { id:"chicken", name:"Crispy Chicken Stack", short:"Crispy Chicken", price:850, desc:"Buttermilk fried chicken thigh, crunchy slaw, pickles and honey-mustard mayo.", img:"assets/hero-chicken.jpg", cat:"chicken", tag:"Crowd favourite" },
    { id:"fries", name:"Loaded Kefta Fries", short:"Kefta Fries", price:650, desc:"Golden fries, spiced kefta, cheddar sauce, jalapeños and a swirl of harissa mayo.", img:"assets/hero-fries.jpg", cat:"fries", tag:"Sharing" },
    { id:"beefbacon", name:"Beef Bacon Smash", short:"Beef Bacon", price:1150, desc:"Smoked beef, double smash, caramelised onion and a glossy brioche top.", img:"assets/hero-bacon.jpg", cat:"burgers", tag:"Smoky" },
    { id:"harissa", name:"Harissa Hot Chicken", short:"Harissa Hot", price:900, desc:"Crispy chicken glazed in honey-harissa, sesame, spring onion and cool slaw.", img:"assets/hero-korean.jpg", cat:"chicken", tag:"Spicy" },
    { id:"mushroom", name:"Mushroom Melt", short:"Mushroom Melt", price:1050, desc:"Smash patty, sautéed mushrooms, melted cheese, garlic mayo and rocket.", img:"assets/hero-mushroom.jpg", cat:"burgers", tag:"New" },
    { id:"harissafries", name:"Frites Harissa", short:"Frites Harissa", price:350, desc:"Skin-on fries tossed in harissa salt, fresh coriander and a squeeze of lemon.", img:"assets/hero-peri.jpg", cat:"fries", tag:"Side" },
    { id:"oreo", name:"Oreo Crunch Shake", short:"Oreo Shake", price:550, desc:"Vanilla ice cream, crushed Oreo, whipped cream and a cookie crown.", img:"assets/hero-shake.jpg", cat:"shakes", tag:"Sweet" },

    // — rest of the menu —
    { id:"triple", name:"Triple Cheese Drip", short:"Triple Drip", price:1350, desc:"Three patties, three cheeses, dripping. Not for the shy.", img:"assets/photos/burger-drip.jpg", cat:"burgers", tag:"Big" },
    { id:"bigcrispy", name:"Big Crispy", short:"Big Crispy", price:950, desc:"Extra-large crispy fillet, lettuce, tomato and sauce algérienne.", img:"assets/photos/chicken-burger.jpg", cat:"chicken", tag:"New" },
    { id:"basket", name:"Chicken Basket", short:"Chicken Basket", price:950, desc:"Five tenders, fries, coleslaw and two dips.", img:"assets/photos/tenders-basket.jpg", cat:"chicken", tag:"Sharing" },
    { id:"tacos", name:"French Tacos Mixte", short:"Tacos Mixte", price:800, desc:"Chicken & kefta, fries inside, cheddar sauce and sauce algérienne — grilled shut.", img:"assets/photos/tacos.jpg", cat:"tacos", tag:"Best seller" },
    { id:"tacosxl", name:"Tacos XL Cordon Bleu", short:"Tacos XL", price:1100, desc:"Cordon bleu, chicken, double cheese sauce. Built for two (or one brave).", img:"assets/photos/tacos-grill.jpg", cat:"tacos", tag:"XL" },
    { id:"chawarma", name:"Chawarma Poulet", short:"Chawarma", price:450, desc:"Marinated chicken off the spit, garlic toum, pickles and fries, rolled tight.", img:"assets/photos/chawarma.jpg", cat:"tacos", tag:"Classic" },
    { id:"chawarmaplate", name:"Assiette Chawarma", short:"Assiette", price:900, desc:"Chicken chawarma plate with fries, salad, toum and warm bread.", img:"assets/photos/chawarma-paper.jpg", cat:"tacos", tag:"Plate" },
    { id:"tenders", name:"Tenders ×5", short:"Tenders", price:700, desc:"Hand-breaded chicken tenders with sauce of your choice.", img:"assets/photos/tenders.jpg", cat:"starters", tag:"To start" },
    { id:"cheesefries", name:"Cheese Fries", short:"Cheese Fries", price:450, desc:"Fries, warm cheddar sauce, crispy onions.", img:"assets/photos/fries-loaded.jpg", cat:"starters", tag:"To start" },
    { id:"strawberry", name:"Strawberry Cloud", short:"Strawberry", price:550, desc:"Fresh strawberries, vanilla, whipped cream.", img:"assets/photos/shake-strawberry.jpg", cat:"shakes", tag:"Sweet" },
    { id:"dates", name:"Deglet Nour Date Shake", short:"Date Shake", price:650, desc:"Biskra dates, cold milk, cinnamon and a caramel drip.", img:"assets/photos/shake-caramel2.jpg", cat:"shakes", tag:"Local" },
    { id:"caramel", name:"Salted Caramel Shake", short:"Caramel", price:600, desc:"Salted butter caramel, vanilla, whipped top.", img:"assets/photos/shake-caramel.jpg", cat:"shakes", tag:"Sweet" },
    { id:"brownie", name:"Brownie & Glace", short:"Brownie", price:450, desc:"Warm chocolate brownie, vanilla ice cream, hot fudge.", img:"assets/photos/brownie.jpg", cat:"sweet", tag:"Sweet" },
    { id:"tea", name:"Thé à la Menthe", short:"Mint Tea", price:150, desc:"Fresh mint, green tea, poured high — the way it should be.", img:"assets/photos/mint-tea.jpg", cat:"sweet", tag:"Tradition" },
  ],

  categories: [
    { id:"starters", label:"To start" },
    { id:"burgers", label:"Smash burgers" },
    { id:"chicken", label:"Crispy chicken" },
    { id:"tacos", label:"Tacos & chawarma" },
    { id:"fries", label:"Fries" },
    { id:"shakes", label:"Shakes" },
    { id:"sweet", label:"Sweet & tea" },
  ],

  combos: [
    { id:"squad", tag:"Squad pick", cat:"Sharing · 4", name:"Squad Box", meta:"4 smash burgers · 2 loaded fries · tenders", price:3900, was:4800, rating:"4.9", votes:"3.8K", img:"assets/combo-squad.jpg" },
    { id:"duo", tag:"Signature", cat:"For two", name:"Duo Box", meta:"2 burgers · shared fries · 2 shakes", price:2600, was:3200, rating:"4.9", votes:"2.1K", img:"assets/photos/tray-red.jpg" },
    { id:"family", tag:"Weekend", cat:"Family · 6", name:"Family Feast", meta:"6 burgers · tacos XL · fries · 1.5L soda", price:6900, was:8500, rating:"4.8", votes:"1.6K", img:"assets/photos/friends-table.jpg" },
    { id:"solo", tag:"Solo", cat:"Menu", name:"Menu Solo", meta:"Burger · fries · drink", price:1200, was:1450, rating:"5.0", votes:"940", img:"assets/photos/burger-basket.jpg" },
  ],

  steps: [
    { n:"01", title:"Local beef, never frozen", body:"Fresh beef from our butcher in Constantine, ground every morning and balled by hand — 90 g each, no fillers.", img:"assets/photos/smash-griddle.jpg" },
    { n:"02", title:"Smash it hard", body:"Onto a 230° flat-top and pressed paper-thin. That crust? It's called flavour.", img:"assets/photos/smash-press2.jpg" },
    { n:"03", title:"Melt the cheese", body:"Cheddar goes on the second it's flipped, steamed under a dome for twelve seconds.", img:"assets/photos/smash-cheese.jpg" },
    { n:"04", title:"Stack & serve", body:"Toasted potato bun, house sauce, pickles. From griddle to tray in under four minutes.", img:"assets/photos/burger-closeup.jpg" },
  ],

  strips: [
    { id:"room", label:"Dining room", title:"The Dining Room", img:"assets/photos/interior-1.jpg" },
    { id:"smash", label:"Smash station", title:"Smash Station", img:"assets/photos/smash-press.jpg" },
    { id:"line", label:"The line", title:"The Line", img:"assets/photos/kitchen-cook.jpg" },
    { id:"shake", label:"Shake bar", title:"Shake Bar", img:"assets/photos/shake-diner.jpg" },
    { id:"booths", label:"Booths", title:"The Booths", img:"assets/photos/interior-2.jpg" },
    { id:"friday", label:"Thursday nights", title:"Thursday Nights", img:"assets/photos/friends-burgers.jpg" },
    { id:"corner", label:"Corner tables", title:"Corner Tables", img:"assets/photos/interior-3.jpg" },
    { id:"tea", label:"Tea corner", title:"Tea Corner", img:"assets/photos/mint-tea-tray.jpg" },
    { id:"pickup", label:"Pick-up", title:"Pick-up Counter", img:"assets/photos/kitchen-cook2.jpg" },
  ],

  shakes: [
    { id:"oreo", name:"Oreo Crunch", img:"assets/photos/shake-oreo.jpg", note:"Cookies & cream, whipped top", price:550 },
    { id:"strawberry", name:"Strawberry Cloud", img:"assets/photos/shake-strawberry.jpg", note:"Fresh strawberries, vanilla", price:550 },
    { id:"caramel", name:"Salted Caramel", img:"assets/photos/shake-caramel.jpg", note:"Butter caramel, sea salt", price:600 },
    { id:"dates", name:"Deglet Nour", img:"assets/photos/shake-caramel2.jpg", note:"Biskra dates, cinnamon", price:650 },
    { id:"honey", name:"Honey & Almond", img:"assets/photos/shake-caramel3.jpg", note:"Kabylie honey, roasted almonds", price:600 },
    { id:"berry", name:"Pink Berry", img:"assets/photos/shake-pink.jpg", note:"Mixed berries, yoghurt", price:550 },
    { id:"double", name:"Double Oreo", img:"assets/photos/shake-oreo2.jpg", note:"Twice the cookie, fudge drip", price:650 },
    { id:"vanilla", name:"Classic Vanilla", img:"assets/photos/shake-diner.jpg", note:"Madagascar vanilla, cream", price:500 },
  ],

  offers: [
    { id:"lunch", kicker:"Lunch rush · Sat–Thu 12h–15h", title:"2 smash for 1\u00a0500\u00a0DA", body:"Two Double Smash Cheese for the price of one and a half. Dine-in or takeaway.", cta:"Order now", img:"assets/photos/burger-closeup.jpg", badge:"−20%" },
    { id:"student", kicker:"Students · every day", title:"Carte étudiant = −20%", body:"Show your student card from Université Constantine 1, 2 or 3 and save on any menu.", cta:"See menus", img:"assets/photos/friends-burgers.jpg", badge:"−20%" },
    { id:"family", kicker:"Weekend · Fri & Sat", title:"Family Feast for six", body:"Six burgers, a Tacos XL, fries and a 1.5 L soda. Save 1 600 DA on the whole table.", cta:"Book a table", img:"assets/photos/friends-table.jpg", badge:"−1 600 DA" },
  ],

  bookChapters: [
    { id:"burgers", label:"Burgers", title:"Smash burgers", img:"assets/photos/burger-checker.jpg", items:[["Double Smash Cheese",950],["Beef Bacon Smash",1150],["Mushroom Melt",1050],["Triple Cheese Drip",1350]] },
    { id:"chicken", label:"Chicken", title:"Crispy chicken", img:"assets/photos/chicken-dark.jpg", items:[["Crispy Chicken Stack",850],["Harissa Hot Chicken",900],["Big Crispy",950],["Chicken Basket",950]] },
    { id:"tacos", label:"Tacos", title:"Tacos & chawarma", img:"assets/photos/tacos.jpg", items:[["French Tacos Mixte",800],["Tacos XL Cordon Bleu",1100],["Chawarma Poulet",450],["Assiette Chawarma",900]] },
    { id:"fries", label:"Fries", title:"Fries & sides", img:"assets/photos/fries-loaded.jpg", items:[["Loaded Kefta Fries",650],["Cheese Fries",450],["Frites Harissa",350],["Tenders ×5",700]] },
    { id:"shakes", label:"Shakes", title:"Shakes", img:"assets/photos/shake-oreo.jpg", items:[["Oreo Crunch",550],["Strawberry Cloud",550],["Deglet Nour Date",650],["Salted Caramel",600]] },
    { id:"sweet", label:"Sweet", title:"Sweet & tea", img:"assets/photos/brownie.jpg", items:[["Brownie & Glace",450],["Thé à la Menthe",150],["Classic Vanilla Shake",500],["Honey & Almond Shake",600]] },
  ],

  gallery: [
    "assets/photos/burger-drip.jpg", "assets/photos/friends-burgers.jpg", "assets/photos/shake-strawberry2.jpg",
    "assets/photos/smash-press2.jpg", "assets/photos/chawarma-wrap.jpg", "assets/photos/interior-3.jpg",
    "assets/photos/chicken-plate.jpg", "assets/photos/tacos-grill.jpg", "assets/photos/shake-caramel3.jpg",
    "assets/photos/burger-checker.jpg", "assets/photos/mint-tea-tall.jpg", "assets/photos/chicken-mayo.jpg",
    "assets/photos/burger-paper.jpg", "assets/photos/brownie-sizzle.jpg", "assets/photos/burger-double.jpg",
  ],

  // Algerian week: Sunday is the first workday, weekend is Friday & Saturday
  moods: [
    { id:"sun", day:"Sunday", title:"Back-to-work lunch", when:"12h – 15h", desc:"Menu Solo at 990 DA to survive the first day of the week.", img:"assets/photos/burger-basket.jpg", cat:"Deal" },
    { id:"mon", day:"Monday", title:"Tacos Monday", when:"All day", desc:"Any French Tacos + a drink for 850 DA.", img:"assets/photos/tacos-grill.jpg", cat:"Deal" },
    { id:"tue", day:"Tuesday", title:"Tenders Tuesday", when:"17h – close", desc:"Second Chicken Basket half price.", img:"assets/photos/tenders.jpg", cat:"Sharing" },
    { id:"wed", day:"Wednesday", title:"Students' night", when:"18h – 23h", desc:"−20% with your student card, free Frites Harissa for groups of 4.", img:"assets/photos/friends-burgers.jpg", cat:"Students" },
    { id:"thu", day:"Thursday", title:"Jeudi soir", when:"20h – 01h", desc:"Weekend starts here. Late menu until 1 am and shakes −30%.", img:"assets/photos/shake-oreo2.jpg", cat:"Late" },
    { id:"fri", day:"Friday", title:"Family Friday", when:"From 14h", desc:"Open after the prayer. Family Feast and free mint tea for the table.", img:"assets/photos/friends-table.jpg", cat:"Family" },
    { id:"sat", day:"Saturday", title:"Match night", when:"Kick-off", desc:"CSC and Les Verts on the big screen. Squad Box −15% during the match.", img:"assets/photos/interior-1.jpg", cat:"Football" },
  ],

  zones: [
    { id:"ground", label:"Ground floor", img:"assets/photos/interior-1.jpg" },
    { id:"booth", label:"Booth", img:"assets/photos/interior-2.jpg" },
    { id:"family", label:"Family room", img:"assets/photos/interior-3.jpg" },
    { id:"takeaway", label:"Takeaway", img:"assets/photos/kitchen-cook2.jpg" },
  ],

  ticker: ["Sauce algérienne on everything", "Smashed fresh in Constantine", "Tacos · Chawarma · Smash", "Open till midnight", "Delivery on Yassir", "Friday from 14h", "Shakes poured all day"],
};
