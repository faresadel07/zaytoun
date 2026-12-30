"""Makes server/usda.ts from the USDA survey foods (FNDDS 2021-2023, public domain).

Download https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2024-10-31.zip,
unpack it, then: python -I scripts/build-usda.py <folder with the csv files> server/usda.ts
"""
import csv, re, sys

folder, out = sys.argv[1:3]
rows = lambda name: csv.DictReader(open(f'{folder}/{name}', encoding='utf8'))
# Halal library, and nothing for babies or patients.
SKIP = re.compile(r'\b(infant|baby|toddler|human|formula|pork|bacon|ham|beer|wine|vodka|rum|whiskey|gin|tequila|cocktail|liqueur|alcoholic|nutritional drink|not reconstituted)\b', re.I)
names = {r['fdc_id']: r['description'].strip() for r in rows('food.csv')}
KEYS = {'208': 0, '203': 1, '205': 2, '204': 3}
values = {}
for r in rows('food_nutrient.csv'):
    if r['nutrient_id'] in KEYS:
        values.setdefault(r['fdc_id'], [None] * 4)[KEYS[r['nutrient_id']]] = float(r['amount'])
lines = sorted(f"{names[i]}|{round(v[0])}|" + '|'.join(f'{x:.1f}'.rstrip('0').rstrip('.') for x in v[1:])
               for i, v in values.items() if None not in v and not SKIP.search(names[i]))
assert not any(c in line for line in lines for c in '`\\$')
with open(out, 'w', encoding='utf8', newline='\n') as f:
    f.write('/** Made by scripts/build-usda.py. USDA FNDDS 2021-2023, public domain. Per 100 g as eaten: name|kcal|protein|carbs|fat */\nexport default `' + '\n'.join(lines) + '`;\n')
print(len(lines))
