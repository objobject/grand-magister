import {HStack} from '@ninna-ui/layout';
import {Link} from '@ninna-ui/primitives';

export function TopNavigation() {
    return (
        <HStack
            as="nav"
            align="center"
            gap="md"
            aria-label="Primary navigation"
            className="h-16 shrink-0 border-b bg-primary px-4 shadow-sm"
        >
            <Link
                href={`${import.meta.env.BASE_URL}map`}
                aria-current="page"
                className="font-medium text-primary-content hover:text-primary-content hover:underline"
            >
                Map
            </Link>
        </HStack>
    );
}
