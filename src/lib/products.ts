import type { StarterAisleId } from '../model/types'

/**
 * What stands where. Singular is enough; plurals, umlauts and compounds are handled in classify.ts:
 * the longest word at the END of a product decides („Apfelsaft“ is a „saft“), so exceptions such as
 * „Kartoffelsalat“ simply stand here in full. Words of up to three letters only count on their own.
 */
export const PRODUCTS: Record<Exclude<StarterAisleId, 'sonstiges'>, string> = {
  obst: `
    obst, gemüse, apfel, birne, banane, orange, apfelsine, mandarine, clementine, zitrone, limette, limone, grapefruit, pampelmuse, pomelo,
    traube, weintraube, beere, erdbeere, himbeere, blaubeere, heidelbeere, brombeere, johannisbeere, stachelbeere, cranberry, kirsche, pflaume,
    zwetschge, pfirsich, nektarine, aprikose, mango, ananas, kiwi, melone, papaya, maracuja, passionsfrucht, granatapfel, feige, kaki, litschi,
    physalis, kokosnuss, rhabarber, quitte, avocado, tomate, gurke, salatgurke, paprika, zucchini, zuchini, aubergine, kürbis, hokkaido, butternut,
    kartoffel, süßkartoffel, karotte, möhre, mohrrübe, rübe, radieschen, rettich, sellerie, pastinake, petersilienwurzel, kohlrabi, brokkoli, broccoli,
    brokoli, blumenkohl, rosenkohl, grünkohl, weißkohl, rotkohl, spitzkohl, chinakohl, kohl, wirsing, pak choi, mangold, spinat, salat, kopfsalat,
    eisbergsalat, feldsalat, rucola, rauke, radicchio, chicorée, endivie, romana, lollo rosso, fenchel, artischocke, spargel, lauch, porree, zwiebel,
    schalotte, frühlingszwiebel, lauchzwiebel, knoblauch, ingwer, chili, chilischote, peperoni, champignon, pilz, pfifferling, steinpilz, shiitake,
    austernpilz, kräuterseitling, maiskolben, zuckerschote, bohne, buschbohne, sprosse, kresse, rote bete, rote beete, topinambur, edamame, kräuter, basilikum,
    petersilie, schnittlauch, dill, minze, koriander, rosmarin, thymian, salbei, suppengrün, suppengemüse, smoothie, dattel, blume, tulpe, rosen`,
  brot: `
    brot, brötchen, semmel, schrippe, baguette, ciabatta, fladenbrot, vollkornbrot, toast, toastbrot, toastbrötchen, sandwich, knäckebrot, zwieback,
    brezel, breze, laugenstange, croissant, hörnchen, franzbrötchen, berliner, krapfen, donut, muffin, bagel, kuchen, käsekuchen, torte, stollen, plunder,
    zimtschnecke, burgerbrötchen, burger bun, bun, hotdogbrötchen, wrap, tortilla, tortillawrap, pita, naan, tortenboden, reiswaffel, maiswaffel, brioche, zopf`,
  fruehstueck: `
    müsli, muesli, cornflakes, flakes, haferflocke, flocke, porridge, granola, cerealien, cini minis, kelloggs, marmelade, konfitüre, gelee, honig,
    nutella, nougatcreme, nusscreme, schokocreme, erdnussbutter, erdnussmus, mandelmus, nussmus, aufstrich, brotaufstrich, ahornsirup, agavendicksaft, pflaumenmus,
    apfelmus, apfelmark, kaffee, espresso, cappuccino, kaffeebohne, kaffeepad, pads, kaffeekapsel, kapsel, kaffeefilter, filtertüte, kaffeesahne, kakao, kaba, nesquik,
    *tee, teebeutel, chai, matcha, rooibos, ovomaltine, heiße schokolade`,
  vorrat: `
    nudel, pasta, spaghetti, spagetti, penne, fusilli, farfalle, tagliatelle, makkaroni, rigatoni, linguine, lasagneplatte, spätzle, gnocchi, reis, basmati, risotto,
    milchreis, couscous, bulgur, quinoa, hirse, polenta, linse, kichererbse, kidneybohne, schwarze bohne, weiße bohne, bohnen dose, baked beans, erbse, mais, dosentomate, passierte tomate, gehackte tomate,
    geschälte tomate, getrocknete tomate, passata, tomatenmark, tomatensauce, tomatensoße, pastasauce, nudelsauce, sauce, soße, soßenbinder, pesto, ketchup, mayonnaise, mayo, senf,
    remoulade, aioli, sojasauce, sojasoße, tabasco, sriracha, worcestersauce, currypaste, currysauce, kokosmilch, brühe, gemüsebrühe, brühwürfel, fond, suppe, tütensuppe,
    eintopf, ravioli, konserve, dose, sauerkraut, rotkraut, apfelrotkohl, gewürzgurke, essiggurke, saure gurke, cornichon, olive, kaper, artischockenherzen, thunfisch, thunfischdose, sardine, dosenfisch,
    kartoffelpüree, püree, kloß, knödel, kloßteig, semmelknödel, instantnudel, ramen, mie nudel, glasnudel, reisnudel, reispapier, nori, sushireis, tacos, taco, tacoshell, fertiggericht,
    miracoli, maggi, knorr, fix, grieß, mungobohne, sojaschnetzel, tahini, dressing, salatdressing, salatsoße, röstzwiebel, crouton`,
  backen: `
    mehl, zucker, puderzucker, vanillezucker, rohrzucker, süßstoff, stevia, backpulver, natron, hefe, trockenhefe, speisestärke, stärke, gelatine, agar agar, sahnesteif, puddingpulver,
    vanille, vanilleschote, vanilleextrakt, tortenguss, kuvertüre, schokodrops, schokotropfen, schokostreusel, streusel, zuckerguss, marzipan, backaroma, aroma, backmischung, backpapier, lebensmittelfarbe,
    gemahlene mandel, gehackte mandel, mandelblättchen, gemahlene haselnuss, kokosraspel, kokosflocke, rosine, mohn, sesam, chiasamen, leinsamen, sonnenblumenkern, kürbiskern, pinienkern, kern,
    paniermehl, semmelbrösel, salz, meersalz, pfeffer, gewürz, paprikapulver, currypulver, curry, kurkuma, zimt, muskat, muskatnuss, kümmel, kreuzkümmel, oregano, majoran, lorbeerblatt, nelke, chilipulver, chiliflocke,
    knoblauchpulver, zwiebelpulver, kardamom, anis, italienische kräuter, kräuter der provence, garam masala, öl, olivenöl, sonnenblumenöl, rapsöl, sesamöl, kokosöl, bratöl, speiseöl, pflanzenöl, erdnussöl, leinöl, kürbiskernöl, essig,
    balsamico, balsamicoessig, backkakao, ahornzucker, backoblate, sirup, zuckerrübensirup`,
  fleisch: `
    fleisch, hackfleisch, hackbällchen, hack, gehacktes, mett, rind, rinderhack, schwein, hähnchen, hühnchen, huhn, hühnerbrust, hähnchenbrust, brustfilet, filet, pute, putenbrust, ente, gans, lamm, wild, steak, schnitzel, kotelett, gulasch, braten,
    geschnetzeltes, roulade, rippchen, spareribs, keule, chicken, chicken wing, wurst, würstchen, wiener, bockwurst, bratwurst, currywurst, weißwurst, leberwurst, teewurst, mettwurst, fleischwurst, lyoner, salami, schinken, kochschinken, speck, bacon, schinkenwürfel, speckwürfel, aufschnitt, mortadella,
    chorizo, cabanossi, leberkäse, frikadelle, bulette, cevapcici, burgerpatty, patty, patties, kassler, leber, fisch, lachs, räucherlachs, forelle, hering, matjes, makrele, kabeljau, seelachs, scholle, dorade, garnele, shrimps, krabbe, muschel, rollmops`,
  kuehlregal: `
    milch, vollmilch, hafermilch, sojamilch, mandelmilch, haferdrink, sojadrink, mandeldrink, buttermilch, kondensmilch, butter, margarine, kräuterbutter, sahne, schlagsahne, kochsahne, schmand, crème fraîche, creme fraiche, crème légère, saure sahne, cuisine, quark,
    joghurt, jogurt, yoghurt, yogurt, skyr, kefir, ayran, pudding, grütze, tiramisu, actimel, fruchtzwerg, milchschnitte, käse, reibekäse, streukäse, frischkäse, schmelzkäse, gouda, edamer, emmentaler, parmesan, grana padano, mozzarella, feta, hirtenkäse,
    schafskäse, ziegenkäse, camembert, brie, cheddar, halloumi, ricotta, mascarpone, burrata, hüttenkäse, körniger frischkäse, harzer, raclette, philadelphia, ei, hühnerei, bio ei, tofu, räuchertofu, tempeh, seitan, veggie, vegane wurst, vegetarische wurst, veggie wurst, veganes hack, veggie hack,
    vegane schnitzel, hummus, zaziki, tzatziki, blätterteig, pizzateig, mürbeteig, flammkuchenteig, hefeteig, teig, tortellini, maultasche, schupfnudel, kartoffelsalat, nudelsalat, krautsalat, fleischsalat, eiersalat, frische hefe, sandwichcreme, kartoffelpuffer, cappelletti, eiskaffee, ingwershot, sushi`,
  snacks: `
    schokolade, milchschokolade, schoki, schoko, praline, schokoriegel, riegel, müsliriegel, proteinriegel, bonbon, gummibärchen, gummibär, haribo, lakritz, kaugummi, lutscher, marshmallow, keks, butterkeks, cookie, plätzchen, waffel, lebkuchen, spekulatius, schokokuss, toffifee, kinderriegel,
    überraschungsei, ü ei, snickers, mars, twix, bounty, kitkat, milka, ritter sport, oreo, chips, flips, erdnussflips, cracker, salzstange, salzbrezel, popcorn, nachos, tortillachips, studentenfutter, nuss, erdnuss, walnuss, haselnuss, cashew, cashewkern, pistazie, mandel, macadamia, paranuss, trockenobst,
    trockenfrucht, süßigkeit, süßes, snack, dip, salsa, schokoladenei, osterei, osterhase, weihnachtsmann, proteinpulver, adventskalender, traubenzucker, maoam, dominostein`,
  getraenke: `
    getränk, wasser, mineralwasser, sprudel, sprudelwasser, saft, orangensaft, *schorle, limo, limonade, cola, coca cola, fanta, sprite, spezi, mezzo mix, pepsi, eistee, energydrink, energy, red bull, monster, drink, sirup wasser, bier, radler, pils, weizen, weizenbier, malzbier, wein, rotwein, weißwein, rosé,
    glühwein, sekt, prosecco, champagner, aperol, gin, rum, wodka, vodka, whisky, whiskey, likör, schnaps, tonic, tonic water, ginger ale, bitter lemon, club mate, mate, kombucha, nektar, multivitamin, isodrink, alkohol, cidre, holunderblütensirup, sodastream`,
  drogerie: `
    shampoo, spülung, haarspülung, haarkur, haarspray, haargel, haargummi, haarfarbe, duschgel, duschbad, seife, flüssigseife, handseife, badesalz, creme, handcreme, gesichtscreme, sonnencreme, bodylotion, lotion, deo, deodorant, parfum, zahnpasta, zahncreme, zahnbürste, zahnseide, mundspülung, mundwasser, rasierer, rasierklinge,
    rasierschaum, rasiergel, tampon, binde, slipeinlage, damenbinde, menstruationstasse, kondom, watte, wattepad, wattestäbchen, abschminktuch, make up, mascara, lippenstift, nagellack, nagellackentferner, lippenpflege, labello, pflaster, taschentuch, tempos, toilettenpapier, klopapier, feuchttuch, feuchtes toilettenpapier, windel,
    pampers, babynahrung, babybrei, brei, gläschen, babymilch, desinfektionsmittel, ibuprofen, paracetamol, aspirin, vitamin, magnesium, hustenbonbon, nasenspray, kontaktlinsenflüssigkeit, kosmetiktuch, haarbürste, peeling, gesichtsmaske`,
  haushalt: `
    waschmittel, weichspüler, waschpulver, colorwaschmittel, fleckenentferner, spülmittel, spüli, spülmaschinentab, geschirrspültab, tabs, spülmaschinensalz, klarspüler, spülmaschinenreiniger, reiniger, allzweckreiniger, badreiniger, glasreiniger, wc reiniger, kloreiniger, wc stein, entkalker, essigreiniger, zitronensäure, putzmittel, scheuermilch,
    schwamm, spülschwamm, putzlappen, lappen, spültuch, wischtuch, putztuch, küchenrolle, küchenpapier, küchentuch, serviette, müllbeutel, müllsack, müllsäcke, biobeutel, gefrierbeutel, frühstücksbeutel, alufolie, frischhaltefolie, folie, butterbrotpapier, zahnstocher, kerze, teelicht, streichholz, streichhölzer, feuerzeug, grillkohle, kohle,
    grillanzünder, batterie, glühbirne, birne led, leuchtmittel, handschuh, putzhandschuh, bürste, besen, staubsaugerbeutel, strohhalm, pappteller, geschenkpapier, klebeband, tesa, stift, kugelschreiber, blumenerde, dünger, zeitung, zeitschrift, geschirrtuch, handtuch, zewa, briefmarke, raumduft, insektenspray`,
  tier: `
    katzenfutter, hundefutter, tierfutter, futter, vogelfutter, nassfutter, trockenfutter, katzenstreu, streu, leckerli, hundekotbeutel, kauknochen, katzenmilch, whiskas, felix, sheba, pedigree, heu, fischfutter, katzensnack, hundesnack`,
  tiefkuehl: `
    eis, *vanilleeis, *schokoeis, *erdbeereis, *speiseeis, *wassereis, *milcheis, zwiebelring, *stieleis, eiscreme, magnum, ben & jerrys, eiswürfel, tiefkühlpizza, pizza, flammkuchen, pommes, pommes frites, kroketten, krokette, rösti, wedges, fischstäbchen, schlemmerfilet, rahmspinat, buttergemüse, tiefkühlgemüse, tiefkühlobst, tiefkühlkräuter, chicken nugget, nugget, frühlingsrolle, lasagne, dampfnudel, germknödel, backfisch, iglo`,
}
