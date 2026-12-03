import { writeFileSync, mkdirSync } from "node:fs";

/*
 * Seed data generator for the Dastarkhan fake API.
 * Each row: Title | Cuisine | Category | minutes | difficulty(1-3) | vegetarian(0/1) | spice(0-3) | ingredients
 */

const ROWS = `
Beshbarmak|Kazakh|Beef|180|3|0|0|Beef brisket,Onion,Flour,Egg,Black pepper,Bay leaf,Parsley
Kuyrdak|Kazakh|Beef|75|2|0|1|Beef liver,Beef heart,Potato,Onion,Garlic,Black pepper,Sunflower oil
Kazakh Manti|Kazakh|Beef|90|3|0|1|Beef mince,Onion,Flour,Egg,Butter,Black pepper,Cumin
Baursak|Kazakh|Bread|60|1|1|0|Flour,Milk,Egg,Sugar,Dry yeast,Salt,Sunflower oil
Shelpek|Kazakh|Bread|40|1|1|0|Flour,Milk,Egg,Sugar,Baking soda,Salt,Sunflower oil
Kespe Sorpa|Kazakh|Soup|120|2|0|0|Lamb shoulder,Onion,Carrot,Potato,Flour,Egg,Dill
Kazakh Shashlik|Kazakh|Street Food|50|2|0|1|Lamb shoulder,Onion,Vinegar,Black pepper,Cumin,Salt
Irimshik Pastry|Kazakh|Dessert|70|2|1|0|Cottage cheese,Flour,Sugar,Butter,Egg,Raisins,Honey
Plov|Uzbek|Rice|90|2|0|1|Lamb shoulder,Rice,Carrot,Onion,Garlic,Cumin,Sunflower oil,Barberry
Lagman|Uzbek|Pasta|80|3|0|2|Beef sirloin,Flour,Bell pepper,Tomato,Onion,Garlic,Soy sauce,Chili flakes
Samsa|Uzbek|Street Food|75|2|0|1|Lamb shoulder,Onion,Flour,Butter,Egg,Cumin,Sesame seeds
Dimlama|Uzbek|Beef|110|2|0|0|Beef brisket,Potato,Carrot,Cabbage,Tomato,Onion,Bell pepper
Spaghetti Carbonara|Italian|Pasta|25|2|0|0|Spaghetti,Bacon,Egg,Parmesan,Black pepper,Olive oil
Margherita Pizza|Italian|Bread|95|2|1|0|Flour,Dry yeast,Tomato,Mozzarella,Basil,Olive oil,Salt
Lasagna Bolognese|Italian|Pasta|140|3|0|0|Lasagna sheets,Beef mince,Tomato,Milk,Butter,Flour,Parmesan,Onion
Risotto Milanese|Italian|Rice|45|3|1|0|Arborio rice,Butter,Parmesan,Onion,White wine,Saffron,Vegetable broth
Tiramisu|Italian|Dessert|40|2|1|0|Mascarpone,Egg,Sugar,Ladyfingers,Coffee,Cocoa powder
Minestrone|Italian|Soup|55|1|1|0|Carrot,Celery,Onion,Tomato,Zucchini,White beans,Pasta,Olive oil
Caprese Salad|Italian|Salad|10|1|1|0|Tomato,Mozzarella,Basil,Olive oil,Salt,Black pepper
Potato Gnocchi|Italian|Pasta|70|3|1|0|Potato,Flour,Egg,Butter,Sage,Parmesan,Salt
Focaccia|Italian|Bread|120|2|1|0|Flour,Dry yeast,Olive oil,Rosemary,Salt,Water
Panna Cotta|Italian|Dessert|35|1|1|0|Cream,Sugar,Gelatin,Vanilla,Strawberry
Arancini|Italian|Street Food|85|3|0|0|Arborio rice,Beef mince,Mozzarella,Egg,Breadcrumbs,Tomato,Sunflower oil
Shoyu Ramen|Japanese|Soup|150|3|0|1|Ramen noodles,Pork belly,Egg,Soy sauce,Ginger,Garlic,Spring onion,Nori
Salmon Maki|Japanese|Seafood|50|3|0|0|Sushi rice,Salmon,Nori,Rice vinegar,Cucumber,Soy sauce,Wasabi
Chicken Katsu Curry|Japanese|Chicken|55|2|0|1|Chicken breast,Breadcrumbs,Egg,Flour,Onion,Carrot,Curry powder,Rice
Miso Soup|Japanese|Soup|20|1|1|0|Miso paste,Tofu,Nori,Spring onion,Dashi powder
Chicken Teriyaki|Japanese|Chicken|30|1|0|0|Chicken thigh,Soy sauce,Mirin,Sugar,Ginger,Sesame seeds,Rice
Gyoza|Japanese|Street Food|70|3|0|1|Pork mince,Cabbage,Garlic,Ginger,Flour,Soy sauce,Sesame oil
Okonomiyaki|Japanese|Street Food|40|2|0|0|Cabbage,Flour,Egg,Bacon,Spring onion,Soy sauce,Mayonnaise
Tonkatsu|Japanese|Pork|40|2|0|0|Pork loin,Breadcrumbs,Egg,Flour,Cabbage,Sunflower oil,Soy sauce
Beef Udon|Japanese|Soup|35|2|0|0|Udon noodles,Beef sirloin,Soy sauce,Mirin,Spring onion,Dashi powder,Egg
Matcha Mochi|Japanese|Dessert|45|2|1|0|Glutinous rice flour,Sugar,Matcha powder,Red bean paste,Water
Tacos al Pastor|Mexican|Pork|95|3|0|2|Pork shoulder,Pineapple,Corn tortilla,Onion,Coriander,Chili flakes,Lime
Guacamole|Mexican|Salad|15|1|1|1|Avocado,Lime,Onion,Tomato,Coriander,Chili flakes,Salt
Cheese Quesadilla|Mexican|Street Food|20|1|1|1|Flour tortilla,Cheddar,Bell pepper,Onion,Butter,Chili flakes
Chicken Enchiladas|Mexican|Chicken|65|2|0|2|Chicken breast,Corn tortilla,Tomato,Cheddar,Onion,Chili flakes,Garlic
Chili con Carne|Mexican|Beef|90|2|0|3|Beef mince,Kidney beans,Tomato,Onion,Garlic,Chili flakes,Cumin,Bell pepper
Bean Burrito|Mexican|Street Food|30|1|1|1|Flour tortilla,Black beans,Rice,Cheddar,Tomato,Onion,Coriander
Churros|Mexican|Dessert|40|2|1|0|Flour,Butter,Egg,Sugar,Cinnamon,Dark chocolate,Sunflower oil
Pozole Rojo|Mexican|Soup|160|3|0|2|Pork shoulder,Hominy,Onion,Garlic,Chili flakes,Oregano,Lime,Radish
Butter Chicken|Indian|Chicken|60|2|0|2|Chicken thigh,Tomato,Cream,Butter,Garlic,Ginger,Garam masala,Yogurt
Chana Masala|Indian|Vegetarian|45|1|1|2|Chickpeas,Tomato,Onion,Garlic,Ginger,Garam masala,Coriander,Sunflower oil
Chicken Biryani|Indian|Rice|110|3|0|2|Chicken thigh,Basmati rice,Yogurt,Onion,Garam masala,Saffron,Mint,Ghee
Palak Paneer|Indian|Vegetarian|40|2|1|1|Paneer,Spinach,Onion,Garlic,Ginger,Cream,Garam masala
Vegetable Samosa|Indian|Street Food|65|2|1|2|Potato,Green peas,Flour,Cumin,Coriander,Chili flakes,Sunflower oil
Dal Tadka|Indian|Vegetarian|40|1|1|1|Red lentils,Onion,Tomato,Garlic,Cumin,Turmeric,Ghee,Coriander
Paneer Tikka Masala|Indian|Vegetarian|50|2|1|2|Paneer,Tomato,Cream,Yogurt,Onion,Garam masala,Bell pepper
Garlic Naan|Indian|Bread|90|2|1|0|Flour,Yogurt,Dry yeast,Garlic,Butter,Sugar,Salt
Gulab Jamun|Indian|Dessert|55|2|1|0|Milk powder,Flour,Sugar,Cardamom,Ghee,Rose water
Ratatouille|French|Vegetarian|60|2|1|0|Eggplant,Zucchini,Bell pepper,Tomato,Onion,Garlic,Olive oil,Thyme
Coq au Vin|French|Chicken|120|3|0|0|Chicken thigh,Red wine,Bacon,Mushroom,Onion,Carrot,Garlic,Thyme
Quiche Lorraine|French|Breakfast|75|2|0|0|Flour,Butter,Egg,Cream,Bacon,Gruyere,Nutmeg
Croissant|French|Bread|240|3|1|0|Flour,Butter,Milk,Dry yeast,Sugar,Egg,Salt
Creme Brulee|French|Dessert|50|2|1|0|Cream,Egg,Sugar,Vanilla,Salt
Beef Bourguignon|French|Beef|200|3|0|0|Beef chuck,Red wine,Bacon,Carrot,Onion,Mushroom,Garlic,Thyme
French Onion Soup|French|Soup|80|2|1|0|Onion,Butter,Beef broth,Baguette,Gruyere,Thyme,White wine
Salade Nicoise|French|Salad|30|1|0|0|Tuna,Potato,Green beans,Egg,Olives,Tomato,Olive oil,Lettuce
Doner Kebab|Turkish|Street Food|55|2|0|1|Lamb shoulder,Flatbread,Onion,Tomato,Lettuce,Yogurt,Paprika
Lahmacun|Turkish|Bread|75|3|0|2|Flour,Lamb mince,Tomato,Onion,Parsley,Chili flakes,Paprika
Menemen|Turkish|Breakfast|20|1|1|1|Egg,Tomato,Bell pepper,Onion,Butter,Chili flakes,Parsley
Baklava|Turkish|Dessert|100|3|1|0|Phyllo dough,Walnuts,Butter,Sugar,Honey,Lemon,Cinnamon
Iskender Kebab|Turkish|Beef|70|2|0|1|Beef sirloin,Flatbread,Tomato,Butter,Yogurt,Paprika,Onion
Mercimek Corbasi|Turkish|Soup|40|1|1|1|Red lentils,Onion,Carrot,Potato,Butter,Paprika,Lemon,Cumin
Turkish Pide|Turkish|Bread|85|2|0|1|Flour,Lamb mince,Mozzarella,Egg,Onion,Parsley,Dry yeast
Kisir|Turkish|Salad|30|1|1|2|Bulgur,Tomato,Spring onion,Parsley,Lemon,Olive oil,Chili flakes
Pad Thai|Thai|Pasta|35|2|0|2|Rice noodles,Shrimp,Egg,Peanuts,Bean sprouts,Lime,Fish sauce,Tamarind paste
Green Curry|Thai|Chicken|45|2|0|3|Chicken thigh,Coconut milk,Green curry paste,Bamboo shoots,Basil,Fish sauce,Lime
Tom Yum Goong|Thai|Soup|35|2|0|3|Shrimp,Lemongrass,Mushroom,Lime,Fish sauce,Chili flakes,Coriander,Ginger
Som Tam|Thai|Salad|20|1|1|3|Green papaya,Carrot,Peanuts,Lime,Fish sauce,Chili flakes,Tomato
Massaman Curry|Thai|Beef|110|3|0|2|Beef chuck,Coconut milk,Potato,Peanuts,Onion,Curry powder,Fish sauce
Mango Sticky Rice|Thai|Dessert|50|2|1|0|Glutinous rice,Coconut milk,Mango,Sugar,Sesame seeds,Salt
Kung Pao Chicken|Chinese|Chicken|30|2|0|3|Chicken breast,Peanuts,Bell pepper,Spring onion,Soy sauce,Chili flakes,Garlic,Rice vinegar
Mapo Tofu|Chinese|Vegetarian|30|2|1|3|Tofu,Spring onion,Garlic,Ginger,Soy sauce,Chili flakes,Sesame oil,Cornstarch
Pork Dumplings|Chinese|Street Food|80|3|0|1|Pork mince,Cabbage,Flour,Ginger,Spring onion,Soy sauce,Sesame oil
Sweet and Sour Pork|Chinese|Pork|45|2|0|1|Pork loin,Pineapple,Bell pepper,Onion,Rice vinegar,Sugar,Cornstarch,Ketchup
Chicken Chow Mein|Chinese|Pasta|30|1|0|1|Egg noodles,Chicken breast,Cabbage,Carrot,Soy sauce,Garlic,Sesame oil
Hot and Sour Soup|Chinese|Soup|35|2|1|3|Tofu,Mushroom,Bamboo shoots,Egg,Rice vinegar,Soy sauce,Cornstarch,Chili flakes
Spring Rolls|Chinese|Street Food|55|2|1|1|Spring roll wrappers,Cabbage,Carrot,Mushroom,Soy sauce,Garlic,Sunflower oil
Adjarian Khachapuri|Georgian|Bread|90|3|1|0|Flour,Sulguni cheese,Egg,Butter,Milk,Dry yeast,Salt
Khinkali|Georgian|Beef|95|3|0|2|Beef mince,Pork mince,Flour,Onion,Coriander,Black pepper,Chili flakes
Lobio|Georgian|Vegetarian|70|1|1|1|Kidney beans,Onion,Walnuts,Garlic,Coriander,Chili flakes,Vinegar
Chakhokhbili|Georgian|Chicken|65|2|0|1|Chicken thigh,Tomato,Onion,Garlic,Coriander,Basil,Chili flakes
Badrijani Nigvzit|Georgian|Vegetarian|45|2|1|1|Eggplant,Walnuts,Garlic,Coriander,Vinegar,Pomegranate,Sunflower oil
Moussaka|Greek|Beef|140|3|0|0|Eggplant,Beef mince,Potato,Tomato,Milk,Flour,Butter,Parmesan
Greek Salad|Greek|Salad|15|1|1|0|Tomato,Cucumber,Red onion,Feta,Olives,Olive oil,Oregano
Chicken Souvlaki|Greek|Chicken|45|1|0|0|Chicken breast,Lemon,Olive oil,Garlic,Oregano,Pita bread,Yogurt
Spanakopita|Greek|Vegetarian|70|2|1|0|Phyllo dough,Spinach,Feta,Egg,Onion,Dill,Olive oil
Tzatziki|Greek|Salad|15|1|1|0|Yogurt,Cucumber,Garlic,Dill,Olive oil,Lemon,Salt
Pork Gyros|Greek|Street Food|60|2|0|1|Pork shoulder,Pita bread,Tomato,Red onion,Yogurt,Paprika,Potato
Classic Cheeseburger|American|Beef|30|1|0|0|Beef mince,Burger buns,Cheddar,Tomato,Lettuce,Onion,Ketchup,Pickles
BBQ Pork Ribs|American|Pork|220|2|0|1|Pork ribs,Ketchup,Honey,Paprika,Garlic,Vinegar,Brown sugar
Mac and Cheese|American|Pasta|40|1|1|0|Macaroni,Cheddar,Milk,Butter,Flour,Breadcrumbs,Mustard
Buttermilk Pancakes|American|Breakfast|25|1|1|0|Flour,Milk,Egg,Butter,Sugar,Baking powder,Maple syrup
Clam Chowder|American|Soup|55|2|0|0|Clams,Potato,Bacon,Onion,Cream,Celery,Butter,Thyme
Cobb Salad|American|Salad|25|1|0|0|Chicken breast,Egg,Bacon,Avocado,Tomato,Lettuce,Blue cheese,Olive oil
Fudge Brownies|American|Dessert|45|1|1|0|Dark chocolate,Butter,Sugar,Egg,Flour,Cocoa powder,Vanilla
Buffalo Wings|American|Chicken|50|2|0|3|Chicken wings,Butter,Hot sauce,Garlic,Celery,Blue cheese,Paprika
Bibimbap|Korean|Rice|50|2|0|2|Rice,Beef sirloin,Spinach,Carrot,Egg,Mushroom,Gochujang,Sesame oil
Kimchi Jjigae|Korean|Soup|40|2|0|3|Kimchi,Pork belly,Tofu,Spring onion,Gochujang,Garlic,Sesame oil
Beef Bulgogi|Korean|Beef|40|1|0|1|Beef sirloin,Soy sauce,Pear,Garlic,Sesame oil,Spring onion,Sugar
Japchae|Korean|Pasta|45|2|1|1|Sweet potato noodles,Spinach,Carrot,Mushroom,Soy sauce,Sesame oil,Onion
Tteokbokki|Korean|Street Food|25|1|1|3|Rice cakes,Gochujang,Fish cake,Spring onion,Sugar,Garlic,Sesame seeds
Korean Fried Chicken|Korean|Chicken|60|3|0|2|Chicken wings,Cornstarch,Gochujang,Honey,Garlic,Soy sauce,Sesame seeds
Seafood Paella|Spanish|Seafood|70|3|0|1|Bomba rice,Shrimp,Mussels,Bell pepper,Tomato,Saffron,Garlic,Olive oil
Gazpacho|Spanish|Soup|20|1|1|0|Tomato,Cucumber,Bell pepper,Garlic,Olive oil,Vinegar,Bread
Tortilla Espanola|Spanish|Breakfast|45|2|1|0|Potato,Egg,Onion,Olive oil,Salt
Patatas Bravas|Spanish|Street Food|40|1|1|2|Potato,Tomato,Paprika,Garlic,Olive oil,Mayonnaise,Chili flakes
Borscht|Russian|Soup|110|2|0|0|Beetroot,Beef brisket,Cabbage,Potato,Carrot,Onion,Tomato,Sour cream
Pelmeni|Russian|Beef|90|3|0|0|Beef mince,Pork mince,Flour,Egg,Onion,Black pepper,Butter
Olivier Salad|Russian|Salad|45|1|0|0|Potato,Carrot,Egg,Pickles,Green peas,Mayonnaise,Chicken breast
Blini|Russian|Breakfast|35|2|1|0|Flour,Milk,Egg,Sugar,Butter,Sour cream,Salt
Beef Stroganoff|Russian|Beef|50|2|0|0|Beef sirloin,Mushroom,Onion,Sour cream,Flour,Butter,Mustard
Syrniki|Russian|Breakfast|30|1|1|0|Cottage cheese,Egg,Flour,Sugar,Sour cream,Raisins,Butter
Pho Bo|Vietnamese|Soup|210|3|0|1|Beef brisket,Rice noodles,Onion,Ginger,Star anise,Fish sauce,Basil,Lime
Banh Mi|Vietnamese|Street Food|35|2|0|2|Baguette,Pork belly,Carrot,Daikon,Coriander,Mayonnaise,Chili flakes
Goi Cuon|Vietnamese|Street Food|40|2|0|1|Rice paper,Shrimp,Rice noodles,Lettuce,Mint,Peanuts,Fish sauce
Bun Cha|Vietnamese|Pork|60|2|0|2|Pork belly,Rice noodles,Fish sauce,Lime,Carrot,Chili flakes,Coriander
Chicken Tagine|Moroccan|Chicken|95|2|0|1|Chicken thigh,Apricots,Onion,Garlic,Cinnamon,Almonds,Olive oil,Cumin
Couscous Royal|Moroccan|Rice|85|2|0|1|Couscous,Lamb shoulder,Carrot,Zucchini,Chickpeas,Onion,Cumin,Harissa
Harira|Moroccan|Soup|70|2|1|1|Red lentils,Chickpeas,Tomato,Onion,Celery,Coriander,Cinnamon,Flour
Shakshuka|Moroccan|Breakfast|30|1|1|2|Egg,Tomato,Bell pepper,Onion,Garlic,Cumin,Paprika,Parsley
Creamy Hummus|Levantine|Vegetarian|25|1|1|0|Chickpeas,Tahini,Lemon,Garlic,Olive oil,Cumin,Paprika
Falafel|Levantine|Street Food|50|2|1|1|Chickpeas,Onion,Garlic,Parsley,Coriander,Cumin,Flour,Sunflower oil
Tabbouleh|Levantine|Salad|25|1|1|0|Bulgur,Parsley,Tomato,Mint,Lemon,Olive oil,Spring onion
Fattoush|Levantine|Salad|20|1|1|0|Pita bread,Tomato,Cucumber,Radish,Lettuce,Sumac,Olive oil,Lemon
Chicken Shawarma|Levantine|Street Food|65|2|0|1|Chicken thigh,Pita bread,Yogurt,Garlic,Paprika,Cumin,Tomato,Pickles
Mujadara|Levantine|Rice|55|1|1|0|Rice,Green lentils,Onion,Cumin,Olive oil,Salt,Yogurt
Fish and Chips|British|Seafood|50|2|0|0|Cod fillet,Potato,Flour,Beer,Sunflower oil,Green peas,Lemon
Shepherds Pie|British|Beef|95|2|0|0|Lamb mince,Potato,Carrot,Onion,Green peas,Butter,Milk,Tomato
Full English Breakfast|British|Breakfast|35|1|0|0|Bacon,Egg,Sausage,Baked beans,Mushroom,Tomato,Toast bread
Scones|British|Dessert|35|1|1|0|Flour,Butter,Milk,Sugar,Baking powder,Egg,Strawberry
Sticky Toffee Pudding|British|Dessert|65|2|1|0|Dates,Flour,Butter,Brown sugar,Egg,Cream,Baking soda
Wiener Schnitzel|German|Pork|35|2|0|0|Pork loin,Breadcrumbs,Egg,Flour,Lemon,Butter,Parsley
Bratwurst with Sauerkraut|German|Pork|40|1|0|0|Sausage,Sauerkraut,Onion,Mustard,Butter,Caraway seeds
Kasespatzle|German|Pasta|45|2|1|0|Flour,Egg,Milk,Gruyere,Onion,Butter,Nutmeg
Black Forest Cake|German|Dessert|120|3|1|0|Flour,Cocoa powder,Egg,Sugar,Cream,Cherries,Dark chocolate,Butter
Doro Wat|Ethiopian|Chicken|120|3|0|3|Chicken thigh,Onion,Berbere,Butter,Garlic,Ginger,Egg,Lemon
Shiro Wat|Ethiopian|Vegetarian|40|1|1|2|Chickpea flour,Onion,Garlic,Berbere,Olive oil,Tomato,Ginger
Ceviche|Peruvian|Seafood|30|2|0|2|Sea bass,Lime,Red onion,Coriander,Chili flakes,Sweet potato,Corn
Lomo Saltado|Peruvian|Beef|40|2|0|2|Beef sirloin,Potato,Tomato,Red onion,Soy sauce,Coriander,Chili flakes,Rice
Aji de Gallina|Peruvian|Chicken|70|2|0|2|Chicken breast,Bread,Milk,Walnuts,Parmesan,Chili flakes,Potato,Egg
Oatmeal Porridge|British|Breakfast|15|1|1|0|Oats,Milk,Honey,Banana,Cinnamon,Butter,Salt
Avocado Toast|American|Breakfast|12|1|1|1|Toast bread,Avocado,Egg,Lemon,Chili flakes,Olive oil,Salt
Greek Yogurt Bowl|Greek|Breakfast|10|1|1|0|Yogurt,Honey,Walnuts,Strawberry,Oats,Cinnamon
Caesar Salad|American|Salad|25|1|0|0|Lettuce,Chicken breast,Parmesan,Bread,Egg,Garlic,Olive oil,Mustard
Tomato Basil Soup|Italian|Soup|35|1|1|0|Tomato,Onion,Garlic,Basil,Cream,Butter,Vegetable broth
Pumpkin Soup|French|Soup|40|1|1|0|Pumpkin,Onion,Garlic,Cream,Butter,Nutmeg,Vegetable broth
Banana Bread|American|Bread|70|1|1|0|Banana,Flour,Sugar,Egg,Butter,Baking soda,Walnuts
Apple Strudel|German|Dessert|80|3|1|0|Phyllo dough,Apple,Sugar,Cinnamon,Raisins,Butter,Breadcrumbs
Cheesecake|American|Dessert|90|2|1|0|Cream cheese,Sugar,Egg,Biscuits,Butter,Vanilla,Sour cream
Grilled Salmon Fillet|French|Seafood|25|1|0|0|Salmon,Lemon,Olive oil,Garlic,Dill,Butter,Black pepper
Shrimp Scampi|Italian|Seafood|25|2|0|1|Shrimp,Spaghetti,Garlic,White wine,Butter,Parsley,Lemon,Chili flakes
Tuna Poke Bowl|Japanese|Seafood|25|1|0|1|Tuna,Rice,Avocado,Cucumber,Soy sauce,Sesame oil,Spring onion,Nori
Stuffed Bell Peppers|Russian|Rice|75|2|0|0|Bell pepper,Rice,Beef mince,Tomato,Onion,Carrot,Sour cream
Eggplant Parmigiana|Italian|Vegetarian|85|2|1|0|Eggplant,Tomato,Mozzarella,Parmesan,Basil,Flour,Olive oil
Vegetable Stir Fry|Chinese|Vegetarian|20|1|1|1|Broccoli,Carrot,Bell pepper,Garlic,Soy sauce,Ginger,Sesame oil,Cornstarch
Lentil Shepherds Pie|British|Vegetarian|80|2|1|0|Green lentils,Potato,Carrot,Onion,Tomato,Butter,Milk,Thyme
Chicken Noodle Soup|American|Soup|60|1|0|0|Chicken breast,Egg noodles,Carrot,Celery,Onion,Parsley,Black pepper
`.trim().split("\n");

const UNIT_RULES = [
  [/^(Onion|Red onion|Egg|Tomato|Potato|Carrot|Bell pepper|Lemon|Lime|Avocado|Banana|Apple|Mango|Zucchini|Eggplant|Cucumber|Radish|Pear|Baguette|Burger buns|Pita bread|Flatbread|Corn tortilla|Flour tortilla|Toast bread|Sausage|Chicken wings|Pork ribs|Mussels|Clams|Daikon|Pumpkin|Green papaya|Beetroot|Pineapple|Pomegranate|Corn|Sweet potato|Garlic|Bay leaf)$/, "pcs"],
  [/^(Milk|Cream|Water|Sunflower oil|Olive oil|Sesame oil|Soy sauce|Fish sauce|Red wine|White wine|Beer|Vinegar|Rice vinegar|Coconut milk|Vegetable broth|Beef broth|Maple syrup|Honey|Hot sauce|Ketchup|Mirin|Rose water|Mayonnaise|Mustard)$/, "ml"],
  [/^(Salt|Black pepper|Cumin|Paprika|Turmeric|Cinnamon|Nutmeg|Oregano|Thyme|Chili flakes|Garam masala|Curry powder|Saffron|Baking powder|Baking soda|Dry yeast|Vanilla|Cardamom|Sumac|Berbere|Caraway seeds|Star anise|Cocoa powder|Matcha powder|Dashi powder|Gelatin|Wasabi)$/, "tsp"],
  [/^(Butter|Ghee|Tahini|Gochujang|Miso paste|Green curry paste|Tamarind paste|Harissa|Sour cream|Red bean paste|Cornstarch)$/, "tbsp"],
];

const unitFor = (name) => {
  for (const [re, unit] of UNIT_RULES) if (re.test(name)) return unit;
  return "g";
};

const BASE_AMOUNT = { pcs: [1, 4], ml: [50, 400], tsp: [1, 3], tbsp: [1, 4], g: [80, 450] };

// FNV-1a: stable per (recipe, ingredient) so the dataset never shifts between builds.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const pick = (seed, min, max) => min + (hash(seed) % (max - min + 1));

const slugify = (value) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const STEP_TEMPLATES = {
  Soup: (ing) => [
    `Prep the base: peel and dice ${ing.slice(0, 2).join(" and ").toLowerCase()}.`,
    `Sweat the aromatics in a heavy pot over medium heat until soft and fragrant, about 6 minutes.`,
    `Add ${ing.slice(2, 4).join(", ").toLowerCase()} and stir for two minutes so the flavours bloom.`,
    `Pour in the liquid, bring to a gentle simmer and cook until everything is tender.`,
    `Season to taste, finish with the fresh herbs and serve hot with bread on the side.`,
  ],
  Dessert: (ing) => [
    `Bring ${ing.slice(0, 2).join(" and ").toLowerCase()} to room temperature before you start.`,
    `Combine the dry ingredients in one bowl and the wet ingredients in another.`,
    `Fold the two together gently — stop as soon as no streaks remain, overmixing makes it dense.`,
    `Cook or chill as the recipe requires, checking a few minutes before the timer ends.`,
    `Cool completely before slicing, then finish with a dusting of sugar or cocoa.`,
  ],
  Salad: (ing) => [
    `Wash and dry ${ing.slice(0, 2).join(" and ").toLowerCase()} thoroughly — wet leaves will not hold dressing.`,
    `Cut everything to a similar size so each forkful carries a bit of all of it.`,
    `Whisk the dressing separately until it emulsifies and tastes slightly too sharp on its own.`,
    `Toss the salad with the dressing just before serving.`,
    `Finish with herbs, a pinch of salt and freshly cracked pepper.`,
  ],
  Bread: (ing) => [
    `Mix the flour with the liquid and leavening until a shaggy dough forms, then rest it 10 minutes.`,
    `Knead until smooth and elastic — it should spring back when poked.`,
    `Cover and prove in a warm spot until roughly doubled in size.`,
    `Shape, add the topping or filling, and give it a short second rise.`,
    `Bake in a well preheated oven until deeply golden and hollow-sounding underneath.`,
  ],
  Breakfast: (ing) => [
    `Get everything ready first: ${ing.slice(0, 3).join(", ").toLowerCase()}. This cooks fast.`,
    `Heat the pan properly before anything touches it.`,
    `Cook over medium heat, moving the ingredients only as much as needed.`,
    `Season at the end so the eggs and vegetables keep their texture.`,
    `Serve straight from the pan while it is still hot.`,
  ],
  "Street Food": (ing) => [
    `Make the filling: combine ${ing.slice(0, 3).join(", ").toLowerCase()} and season it boldly.`,
    `Rest the mixture so the flavours settle while you prepare the wrapper or dough.`,
    `Shape in batches, keeping the rest covered so nothing dries out.`,
    `Fry, grill or steam until crisp and cooked through, working in small batches.`,
    `Drain briefly and serve immediately with the dipping sauce.`,
  ],
};

const DEFAULT_STEPS = (ing) => [
  `Prep: trim, peel and cut ${ing.slice(0, 3).join(", ").toLowerCase()} into even pieces.`,
  `Heat a pan until hot, then sear the main ingredient without crowding it — colour is flavour.`,
  `Lower the heat and build the sauce with the aromatics and spices, scraping the base of the pan.`,
  `Return everything to the pan, cover and cook until tender, checking the seasoning as you go.`,
  `Rest for a few minutes off the heat, then plate and garnish.`,
];

const CALORIE_BASE = {
  Soup: 210, Salad: 190, Dessert: 420, Bread: 330, Breakfast: 350, Rice: 480,
  Pasta: 520, Beef: 560, Pork: 540, Chicken: 460, Seafood: 390, Vegetarian: 350,
  "Street Food": 440,
};

const recipes = ROWS.map((row, index) => {
  const [title, cuisine, category, minutes, difficulty, veg, spice, ingredientList] = row.split("|");
  const names = ingredientList.split(",");
  const id = index + 1;
  const seed = `${id}-${title}`;

  const ingredients = names.map((name) => {
    const unit = unitFor(name);
    const [min, max] = BASE_AMOUNT[unit];
    return { name, amount: pick(`${seed}-${name}`, min, max), unit };
  });

  const steps = (STEP_TEMPLATES[category] ?? DEFAULT_STEPS)(names);
  const calories = CALORIE_BASE[category] + pick(`${seed}-cal`, -60, 90) + names.length * 6;
  const rating = Number((3.6 + pick(`${seed}-rate`, 0, 13) / 10).toFixed(1));

  const tags = [];
  if (Number(veg)) tags.push("vegetarian");
  if (Number(spice) >= 2) tags.push("spicy");
  if (Number(minutes) <= 30) tags.push("quick");
  if (Number(difficulty) === 3) tags.push("advanced");
  if (calories < 350) tags.push("light");
  if (names.length >= 8) tags.push("rich");

  return {
    id,
    slug: slugify(title),
    title,
    cuisine,
    category,
    minutes: Number(minutes),
    difficulty: ["easy", "medium", "hard"][Number(difficulty) - 1],
    difficultyLevel: Number(difficulty),
    servings: pick(`${seed}-serv`, 2, 6),
    calories,
    rating,
    reviews: pick(`${seed}-rev`, 14, 980),
    isVegetarian: Boolean(Number(veg)),
    spiceLevel: Number(spice),
    ingredients,
    steps,
    tags,
    summary: `${title} — a ${["easy", "medium", "hard"][Number(difficulty) - 1]} ${category.toLowerCase()} dish from ${cuisine} cooking, ready in about ${minutes} minutes.`,
    addedAt: new Date(Date.UTC(2025, pick(`${seed}-m`, 0, 11), pick(`${seed}-d`, 1, 28))).toISOString(),
  };
});

mkdirSync(new URL("../src/data/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../src/data/recipes.json", import.meta.url),
  `${JSON.stringify(recipes, null, 0)}\n`
);

const cuisines = [...new Set(recipes.map((r) => r.cuisine))].sort();
const categories = [...new Set(recipes.map((r) => r.category))].sort();
const ingredientNames = [...new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.name)))].sort();

writeFileSync(
  new URL("../src/data/taxonomy.json", import.meta.url),
  `${JSON.stringify({ cuisines, categories, ingredientNames }, null, 2)}\n`
);

console.log(`recipes: ${recipes.length}`);
console.log(`cuisines: ${cuisines.length}`, cuisines.join(", "));
console.log(`categories: ${categories.length}`, categories.join(", "));
console.log(`ingredients: ${ingredientNames.length}`);
