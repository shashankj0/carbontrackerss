# Python Verification script for EcoSphere Carbon Footprint Calculations

test_state = {
    "electricity": 250,
    "heating": 100,
    "energyTariff": "standard",
    
    "carDistance": 800,
    "carType": "petrol",
    "transitDistance": 150,
    "flightHours": 15,
    
    "diet": "average",
    "foodSource": "mixed",
    
    "wasteWeekly": 15,
    "recycling": "basic",
    "shoppingHabits": "moderate",
    
    "treesPlanted": 80,
    "solarPanels": 10,
    "carbonCredits": 5
}

def run_test():
    print("=== ECOSPHERE CALCULATION VERIFICATION ===")
    
    # 1. Energy
    tariff_mult = 1.0
    if test_state["energyTariff"] == "partial":
        tariff_mult = 0.5
    elif test_state["energyTariff"] == "clean":
        tariff_mult = 0.0
        
    energy_electricity_carbon = (test_state["electricity"] * 0.4 * 12 * tariff_mult) / 1000
    energy_heating_carbon = (test_state["heating"] * 0.2 * 12) / 1000
    energy_total = energy_electricity_carbon + energy_heating_carbon
    print(f"\n1. Energy Emissions: {energy_total:.3f} Tons CO2e/yr")
    print(f"   - Electricity: {energy_electricity_carbon:.3f} Tons")
    print(f"   - Heating: {energy_heating_carbon:.3f} Tons")

    # 2. Transport
    car_emissions_factor = 0.18
    if test_state["carType"] == "diesel":
        car_emissions_factor = 0.17
    elif test_state["carType"] == "hybrid":
        car_emissions_factor = 0.09
    elif test_state["carType"] == "ev":
        car_emissions_factor = 0.03
        
    transport_car_carbon = (test_state["carDistance"] * car_emissions_factor * 12) / 1000
    transport_transit_carbon = (test_state["transitDistance"] * 0.04 * 12) / 1000
    transport_flight_carbon = test_state["flightHours"] * 0.1
    transport_total = transport_car_carbon + transport_transit_carbon + transport_flight_carbon
    print(f"\n2. Transportation Emissions: {transport_total:.3f} Tons CO2e/yr")
    print(f"   - Car Commuting: {transport_car_carbon:.3f} Tons")
    print(f"   - Public Transit: {transport_transit_carbon:.3f} Tons")
    print(f"   - Flights: {transport_flight_carbon:.3f} Tons")

    # 3. Diet
    diet_base = 1.7
    if test_state["diet"] == "meat-heavy":
        diet_base = 2.5
    elif test_state["diet"] == "vegetarian":
        diet_base = 1.2
    elif test_state["diet"] == "vegan":
        diet_base = 0.9
        
    food_origin_bonus = 0.0
    if test_state["foodSource"] == "imported":
        food_origin_bonus = 0.3
    elif test_state["foodSource"] == "local":
        food_origin_bonus = -0.2
        
    food_total = max(0.2, diet_base + food_origin_bonus)
    print(f"\n3. Diet & Origin Emissions: {food_total:.3f} Tons CO2e/yr")

    # 4. Waste & Consumption
    recycling_mult = 0.8
    if test_state["recycling"] == "none":
        recycling_mult = 1.0
    elif test_state["recycling"] == "advanced":
        recycling_mult = 0.5
    waste_carbon = (test_state["wasteWeekly"] * 52 * 0.5 * recycling_mult) / 1000
    
    shopping_base = 0.6
    if test_state["shoppingHabits"] == "heavy":
        shopping_base = 1.5
    elif test_state["shoppingHabits"] == "minimalist":
        shopping_base = 0.15
    waste_total = waste_carbon + shopping_base
    print(f"\n4. Waste & Purchasing Emissions: {waste_total:.3f} Tons CO2e/yr")

    # Totals
    gross_footprint = energy_total + transport_total + food_total + waste_total
    print(f"\n========================================")
    print(f"Gross Carbon Footprint: {gross_footprint:.3f} Tons CO2e/yr")

    # Sequestration
    sequestered_trees = (test_state["treesPlanted"] * 22) / 1000
    sequestered_solar = (test_state["solarPanels"] * 300) / 1000
    sequestered_credits = test_state["carbonCredits"] * 1.0
    total_offsets = sequestered_trees + sequestered_solar + sequestered_credits
    
    print(f"\nOffsets & Mitigations: -{total_offsets:.3f} Tons CO2e/yr")
    print(f"   - Trees ({test_state['treesPlanted']}): {sequestered_trees:.3f} Tons")
    print(f"   - Solar Panels ({test_state['solarPanels']}): {sequestered_solar:.3f} Tons")
    print(f"   - Carbon Credits ({test_state['carbonCredits']}): {sequestered_credits:.3f} Tons")

    net_footprint = max(-10.0, gross_footprint - total_offsets)
    print(f"Net Carbon Balance: {net_footprint:.3f} Tons CO2e/yr")
    
    is_neutral = net_footprint <= 0
    print(f"Status: {'CARBON NEUTRAL (PASS)' if is_neutral else 'NOT CARBON NEUTRAL (ALERT)'}")
    print(f"========================================")

if __name__ == "__main__":
    run_test()
