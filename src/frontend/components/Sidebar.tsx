import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Drawer, Popover } from '@ninna-ui/overlays';
import { Button, IconButton, Badge } from '@ninna-ui/primitives';
import { Input, Checkbox } from '@ninna-ui/forms';
import { ArrowLeftFromLine, ArrowRightFromLine } from 'lucide-react';
import { MONSTERS_DATA } from '../data/monstersData';

type MultiSelectProp = 'monsters';

type MultiSelectOption = {
    label: string;
    value: string;
};

type SearchableMultiSelectProps = {
    label: string;
    onToggle: (value: string) => void;
    onClear: () => void;
    options: MultiSelectOption[];
    selected: ReadonlySet<string>;
};

export function Sidebar() {
    const [isExpanded, setExpanded] = useState(false);
    const [showOnlyEliteMonsters, setShowOnlyEliteMonsters] = useState(false);
    const [params, setParams] = useSearchParams();

    const selected = useMemo<Record<MultiSelectProp, Set<string>>>(() => ({
        monsters: new Set(params.get('monsters')?.split(',').filter(Boolean) ?? []),
    }), [params]);

    const updateSelectedOptions = useCallback((prop: MultiSelectProp, update: (values: Set<string>) => void) => {
        setParams((previousParams) => {
            const nextParams = new URLSearchParams(previousParams);
            const values = new Set(nextParams.get(prop)?.split(',').filter(Boolean) ?? []);

            update(values);

            if (values.size === 0) {
                nextParams.delete(prop);
            } else {
                nextParams.set(prop, Array.from(values).join(','));
            }

            return nextParams;
        });
    }, [setParams]);

    const toggleOption = useCallback((prop: MultiSelectProp, value: string) => {
        updateSelectedOptions(prop, (values) => {
            if (values.has(value)) {
                values.delete(value);
            } else {
                values.add(value);
            }
        });
    }, [updateSelectedOptions]);

    const clearOptions = useCallback((prop: MultiSelectProp) => {
        updateSelectedOptions(prop, (values) => values.clear());
    }, [updateSelectedOptions]);

    return (
        <Drawer modal={false} open={isExpanded}>
            <Drawer.Trigger asChild>
                <IconButton
                    className="absolute top-4 right-4 z-1000"
                    onClick={() => setExpanded(!isExpanded)}
                    icon={<ArrowLeftFromLine />}
                    color="primary"
                    variant="outline"
                    aria-label="Open filters"
                />
            </Drawer.Trigger>
            <Drawer.Content closeOnOverlayClick={false} className="border border-border bg-base-100 text-base-content">
                <Drawer.Header className="flex justify-end w-full">
                    <IconButton
                        onClick={() => setExpanded(!isExpanded)}
                        icon={<ArrowRightFromLine />}
                        color="primary"
                        variant="outline"
                        aria-label="Close filters"
                    />
                </Drawer.Header>
                <Drawer.Body>
                    <label className="mb-3 flex items-center gap-2 text-sm cursor-pointer">
                        <Checkbox
                            checked={showOnlyEliteMonsters}
                            onCheckedChange={(checked) => setShowOnlyEliteMonsters(checked === true)}
                        />
                        Show only elite monsters
                    </label>
                    <SearchableMultiSelect
                        label="monsters"
                        options={MONSTERS_DATA
                            .filter((mob) => !showOnlyEliteMonsters || mob.isElite)
                            .map((mob) => ({
                                label: `${mob.name} (lv. ${mob.level})`,
                                value: String(mob.id),
                            }))}
                        selected={selected.monsters}
                        onToggle={(value) => toggleOption('monsters', value)}
                        onClear={() => clearOptions('monsters')}
                    />
                </Drawer.Body>
                <Drawer.Footer>
                    <Drawer.Close asChild>
                        <Button variant="ghost">Cancel</Button>
                    </Drawer.Close>
                    <Button>Save</Button>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer>
    );
}

export function SearchableMultiSelect({
    label,
    onToggle,
    onClear,
    options,
    selected,
}: SearchableMultiSelectProps) {
    const maxVisible = 2;
    const [search, setSearch] = useState('');

    const filteredOptions = options.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase()),
    );
    const selectedValues = Array.from(selected);
    const selectedLabels = new Map(options.map((option) => [option.value, option.label]));
    const visibleItems = selectedValues.slice(0, maxVisible);
    const remainingCount = selectedValues.length - maxVisible;

    return (
        <Popover>
            <Popover.Trigger asChild>
                <Button variant="outline" className="w-72 justify-start flex-wrap gap-1 h-auto min-h-10">
                    {selectedValues.length === 0 ? (
                        <span className="text-base-500">Search {label}...</span>
                    ) : (
                        <>
                            {visibleItems.map((value) => (
                                <Badge key={value} variant="secondary">
                                    {selectedLabels.get(value) ?? value}
                                </Badge>
                            ))}
                            {remainingCount > 0 && (
                                <Badge variant="outline" className="text-xs">
                                    and {remainingCount} more
                                </Badge>
                            )}
                        </>
                    )}
                </Button>
            </Popover.Trigger>

            <Popover.Content className="w-72 p-2 space-y-2">
                <div className="flex items-center gap-2">
                    <Input
                        placeholder={`Search ${label}...`}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    {selectedValues.length > 0 && (
                        <button
                            type="button"
                            className="shrink-0 text-sm text-primary hover:underline"
                            onClick={onClear}
                        >
                            Clear
                        </button>
                    )}
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1">
                    {filteredOptions.map(({ label: optionLabel, value }) => (
                        <label key={value} className="flex items-center gap-2 rounded p-1.5 cursor-pointer hover:bg-base-200">
                            <Checkbox
                                checked={selected.has(value)}
                                onCheckedChange={() => onToggle(value)}
                            />
                            <span className="text-sm">{optionLabel}</span>
                        </label>
                    ))}
                </div>
            </Popover.Content>
        </Popover>
    );
}
