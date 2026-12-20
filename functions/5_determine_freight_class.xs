function "Determine Freight Class" {
  input {
    json package?
    decimal width
    decimal length
    decimal height
    decimal weight
    text dimension_unit_type filters=trim
    text weight_unit_type filters=trim
  }

  stack {
    !api.lambda {
      code = """
        function determineDensityAndClass(event) {
            const { length, width, height, weight, weightUnit, dimensionUnit } = event;
            const { lengthInches, widthInches, heightInches } = convertDimensions(length, width, height, dimensionUnit);
            const weightLbs = convertWeight(weight, weightUnit);
            const volumeCubicFeet = (lengthInches * widthInches * heightInches) / 1728;
            const density = weightLbs / volumeCubicFeet;
            const estimatedClass = getFreightClass(density);
        
            return {
                totalWeightLbs: weightLbs,
                totalCubicFeet: volumeCubicFeet,
                density,
                estimatedClass
            };
        }
        
        function convertDimensions(length, width, height, unit) {
            if (unit === 'cm') {
                return {
                    lengthInches: length * 0.393701,
                    widthInches: width * 0.393701,
                    heightInches: height * 0.393701
                };
            }
            return {
                lengthInches: length,
                widthInches: width,
                heightInches: height
            };
        }
        
        function convertWeight(weight, unit) {
            if (unit === 'kg') {
                return weight * 2.20462;
            }
            return weight;
        }
        
        function getFreightClass(density) {
            if (density >= 50) return 50;
            if (density >= 35) return 55;
            if (density >= 30) return 60;
            if (density >= 22.5) return 65;
            if (density >= 15) return 70;
            if (density >= 13.5) return 77.5;
            if (density >= 12) return 85;
            if (density >= 10.5) return 92.5;
            if (density >= 9) return 100;
            if (density >= 8) return 110;
            if (density >= 7) return 125;
            if (density >= 6) return 150;
            if (density >= 5) return 175;
            if (density >= 4) return 200;
            if (density >= 3) return 250;
            if (density >= 2) return 300;
            if (density >= 1) return 400;
            return 500;
        }
        const event = $input.package;
        const result = determineDensityAndClass(event);
        console.log('Result:', JSON.stringify(result, null, 2));  // Output the result
        
        return result;
        """
      timeout = 10
    } as $frieght
  
    api.lambda {
      code = """
        const calculateFreightClass = (length, width, height, weight, weightUnit, dimensionUnit) => {
            const INCHES_IN_FOOT = 12;
            const CM_IN_INCH = 2.54;
            const CUBIC_INCHES_IN_CUBIC_FOOT = 1728;
            const KG_IN_LBS = 2.20462;
            if (dimensionUnit === "cm") {
                length /= CM_IN_INCH;
                width /= CM_IN_INCH;
                height /= CM_IN_INCH;
            }
            const volumeInCubicFeet = (length * width * height) / CUBIC_INCHES_IN_CUBIC_FOOT;
            if (weightUnit === "kg") {
                weight *= KG_IN_LBS;
            }
            const density = weight / volumeInCubicFeet;
            const getFreightClass = (density) => {
                if (density >= 50) return 50;
                else if (density >= 35) return 55;
                else if (density >= 30) return 60;
                else if (density >= 22.5) return 65;
                else if (density >= 15) return 70;
                else if (density >= 13) return 77.5;
                else if (density >= 12) return 85;
                else if (density >= 10.5) return 92.5;
                else if (density >= 9) return 100;
                else if (density >= 8) return 110;
                else if (density >= 7) return 125;
                else if (density >= 6) return 150;
                else if (density >= 5) return 175;
                else if (density >= 4) return 200;
                else if (density >= 3) return 250;
                else if (density >= 2) return 300;
                else if (density >= 1) return 400;
                else return 500;
            }
            const freightClass = getFreightClass(density);
            return {
                volumeInCubicFeet,
                density,
                freightClass
            };
        };
        const length = $input.length;   // Length in cm
        const width = $input.width;    // Width in cm
        const height = $input.height;   // Height in cm
        const weight = $input.weight; // Weight in kg
        const weightUnit = $input.weight_unit_type; // Weight unit
        const dimensionUnit = $input.dimension_unit_type; // Dimension unit
        
        const result = calculateFreightClass(length, width, height, weight, weightUnit, dimensionUnit);
        console.log(`Total cubic feet: ${result.volumeInCubicFeet.toFixed(2)}`);
        console.log(`Total pounds per cubic foot: ${result.density.toFixed(2)}`);
        console.log(`The freight class of the package is: ${result.freightClass}`);
        
        return result;
        """
      timeout = 10
    } as $frieght
  
    conditional {
      if (($frieght|is_empty) == false) {
        var.update $frieght {
          value = $frieght
            |set:"volumeInCubicFeet":$frieght.volumeInCubicFeet
            |set:"density":$frieght.density
            |set:"freightClass":$frieght.freightClass
        }
      }
    }
  }

  response = $frieght
}