import usePlacesAutocomplete, {
    getGeocode,
    getLatLng,
} from "use-places-autocomplete";
import {
    Command,
    CommandGroup,
    CommandItem,
    CommandList,
    CommandInput,
} from "../ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { ChevronsUpDown, MapPin } from "lucide-react";
import { cn } from "../../lib/utils";
import { useState } from "react";

interface AddressAutocompleteProps {
    value?: string;
    onChange: (address: string, details?: any) => void;
    placeholder?: string;
    className?: string;
}

export default function AddressAutocomplete({
    value,
    onChange,
    placeholder = "Search address...",
    className,
}: AddressAutocompleteProps) {
    const [open, setOpen] = useState(false);

    const {
        ready,
        value: searchValue,
        suggestions: { status, data },
        setValue: setSearchValue,
        clearSuggestions,
    } = usePlacesAutocomplete({
        requestOptions: {
            /* Define search scope here */
            componentRestrictions: { country: "us" },
        },
        debounce: 300,
        defaultValue: value,
    });

    const handleSelect = async (address: string) => {
        setSearchValue(address, false);
        clearSuggestions();
        setOpen(false);

        try {
            const results = await getGeocode({ address });
            const { lat, lng } = await getLatLng(results[0]);

            // Extract address components
            const components = results[0].address_components;
            const details = {
                address: address,
                city: components.find(c => c.types.includes('locality'))?.long_name || '',
                state: components.find(c => c.types.includes('administrative_area_level_1'))?.short_name || '',
                zip: components.find(c => c.types.includes('postal_code'))?.long_name || '',
                country: components.find(c => c.types.includes('country'))?.short_name || 'US',
                coordinates: { lat, lng }
            };

            onChange(address, details);
        } catch (error) {
            console.error("Error: ", error);
            onChange(address); // Fallback
        }
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn("w-full justify-between text-left font-normal", !value && "text-muted-foreground", className)}
                >
                    <span className="truncate">{value || placeholder}</span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder={placeholder}
                        value={searchValue}
                        onValueChange={setSearchValue}
                        disabled={!ready}
                    />
                    <CommandList>
                        {status === "OK" && (
                            <CommandGroup heading="Suggestions">
                                {data.map(({ place_id, description }) => (
                                    <CommandItem
                                        key={place_id}
                                        value={description}
                                        onSelect={handleSelect}
                                        className="cursor-pointer"
                                    >
                                        <MapPin className="mr-2 h-4 w-4 text-gray-400" />
                                        {description}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}
                        {status === "ZERO_RESULTS" && (
                            <div className="py-6 text-center text-sm text-gray-500">
                                No addresses found.
                            </div>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
