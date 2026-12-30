import type { StarterAisleId } from '../model/types'

/**
 * English names, for recipes. Unlike the German words they only count as whole words or phrases,
 * never as the end of a longer word („Erdbeer“ is no „beer“). The last known word decides
 * („chicken stock“ is a „stock“), so only exceptions need a phrase of their own.
 */
export const PRODUCTS_EN: Partial<Record<Exclude<StarterAisleId, 'sonstiges'>, string>> = {
  obst: `
    fruit, vegetable, veggies, apple, pear, orange, lemon, lime, lemon juice, lime juice, lemon zest, lime zest, orange zest, grape, berry, strawberry, raspberry, blueberry, blackberry, cherry, plum, peach, nectarine, apricot, pineapple,
    pomegranate, fig, date, coconut, watermelon, cantaloupe, tomato, cucumber, bell pepper, peppers, poblano, poblano pepper, jalapeno pepper, serrano pepper, chili pepper, chile pepper, romaine, persimmon, red pepper, green pepper, yellow pepper, eggplant, courgette, squash, pumpkin, potato, sweet potato, yam, carrot, beet, beetroot, radish, turnip, parsnip,
    celery, celery stalk, broccoli, broccolini, cauliflower, brussels sprout, brussel sprout, sprout, cabbage, kale, bok choy, chard, spinach, lettuce, butter lettuce, arugula, rocket, salad, greens, fennel, artichoke, asparagus, leek, onion, green onion, spring onion, scallion, shallot,
    garlic, garlic clove, clove of garlic, ginger, jalapeno, jalapeño, serrano, chile, chilli, green chili, red chili, mushroom, corn on the cob, ear of corn, green bean, snow pea, snap pea, sugar snap pea, herb, fresh herb, basil, parsley, chive, mint, cilantro, fresh coriander, rosemary, fresh thyme, sage, lemongrass`,
  brot: `
    bread, bread roll, dinner roll, hamburger bun, burger bun, hot dog bun, sourdough, english muffin, pita bread, flatbread, cake, pie crust, pastry, tortilla, tortilla wrap`,
  fruehstueck: `
    oat, oats, oatmeal, cereal, jam, jelly, honey, maple syrup, peanut butter, almond butter, applesauce, apple sauce, coffee, instant coffee, tea, cocoa mix, hot chocolate`,
  vorrat: `
    noodle, orzo, water chestnut, artichoke heart, rice wine, mirin, vanilla pudding mix, pudding mix, noodle, egg noodle, macaroni, lasagna noodle, lasagne sheet, rice, rice noodle, wild rice, brown rice, lentil, chickpea, garbanzo bean, bean, black bean, kidney bean, white bean, pinto bean, cannellini bean, navy bean, refried bean, pea, corn, sweetcorn, corn kernel, tomato paste, tomato puree, tomato sauce, crushed tomato, diced tomato, stewed tomato,
    sun dried tomato, canned tomato, marinara, pasta sauce, sauce, hot sauce, soy sauce, tamari, fish sauce, oyster sauce, hoisin, hoisin sauce, teriyaki, worcestershire, worcestershire sauce, barbecue sauce, bbq sauce, enchilada sauce, curry paste, coconut milk, coconut cream, mustard, dijon, dijon mustard, mayonnaise, relish, pickle, caper,
    stock, broth, bouillon, stock cube, soup, tuna, anchovy, taco shell, stuffing, ranch dressing, green chiles`,
  backen: `
    flour, sugar, powdered sugar, icing sugar, confectioners sugar, baking powder, baking soda, bicarbonate of soda, yeast, cornstarch, corn starch, cornflour, cornmeal, starch, cream of tartar, gelatin, vanilla, vanilla extract, vanilla bean, almond extract, peppermint extract, extract, chocolate chip, chocolate chunk, semisweet chocolate, baking chocolate, white chocolate chip,
    cocoa, cocoa powder, sprinkles, frosting, molasses, corn syrup, syrup, shredded coconut, desiccated coconut, coconut flake, raisin, ground almond, poppy seed, sesame seed, chia seed, flax seed, flaxseed, sunflower seed, pumpkin seed, pine nut, seed, breadcrumb, bread crumb, panko, food coloring,
    salt, sea salt, kosher salt, pepper, black pepper, white pepper, cayenne pepper, cayenne, peppercorn, red pepper flake, chili flake, chili powder, garlic powder, onion powder, garlic salt, onion salt, mustard powder, dry mustard, mustard seed, celery salt, celery seed, spice, seasoning, italian seasoning, taco seasoning, smoked paprika, sweet paprika, ground paprika,
    cumin, ground cumin, turmeric, cinnamon, cinnamon stick, nutmeg, ground nutmeg, clove, ground ginger, ground coriander, coriander seed, allspice, cardamom, thyme, dried basil, dried parsley, dried rosemary, dried sage, dried dill, dried mint, dried herb, bay leaf, bay leaves, lemon pepper, fennel seed, oil, olive oil, vegetable oil, canola oil, cooking oil, cooking spray, shortening, vinegar,
    apple cider vinegar, rice vinegar, red wine vinegar, white wine vinegar, liquid smoke, sweetener, parchment paper`,
  fleisch: `
    meat, beef, ground beef, minced beef, beef mince, mince, pork, ground pork, pork chop, pork tenderloin, tenderloin, ground turkey, chicken, breast, chicken breast, thigh, chicken thigh, drumstick, turkey, duck, lamb, veal, ham, sausage, pepperoni, prosciutto, pancetta, rib, short rib, brisket, chuck roast, roast, meatball, deli meat, hot dog, fish, fish fillet, salmon, smoked salmon, cod, tilapia, halibut, trout, shrimp, prawn, crab, lobster, scallop, clam, mussel, squid`,
  kuehlregal: `
    milk, whole milk, skim milk, almond milk, oat milk, soy milk, butter, cream, heavy cream, whipping cream, heavy whipping cream, double cream, single cream, whipped cream, sour cream, cream cheese, half and half, evaporated milk, condensed milk, sweetened condensed milk, yogurt, yoghurt, greek yogurt, cheese, cottage cheese, goat cheese, blue cheese, swiss cheese,
    monterey jack, pepper jack, provolone, gruyere, parmigiano, egg, egg white, egg yolk, yolk, puff pastry, phyllo, phyllo dough, filo pastry, pizza dough, cookie dough, dough, ghee, buttermilk`,
  snacks: `
    chocolate, dark chocolate, milk chocolate, candy, marshmallow, marshmallow fluff, cookie, graham cracker, cracker, pretzel, chip, potato chip, tortilla chip, nut, walnut, pecan, almond, hazelnut, peanut, cashew, pistachio, macadamia nut, dried fruit, dried cranberry, granola bar`,
  getraenke: `
    water, sparkling water, club soda, soda, juice, orange juice, apple cider, apple juice, cranberry juice, pineapple juice, iced tea, ice tea, lemonade, wine, red wine, white wine, beer, champagne, whisky, bourbon, brandy, tequila, liqueur, dr pepper`,
  drogerie: `
    hand cream, face cream, shaving cream, body butter, body lotion, toothpaste, toothbrush, toilet paper, soap, tissue, diaper, sunscreen, conditioner`,
  haushalt: `
    paper towel, dish soap, detergent, laundry detergent, aluminum foil, tin foil, plastic wrap, trash bag, sponge, candle, toothpick`,
  tier: `cat food, dog food, cat litter`,
  tiefkuehl: `ice, ice cube, ice cream, vanilla ice cream, french fries, fries, hash brown, tater tot, popsicle, fish stick, whipped topping, cool whip`,
}
