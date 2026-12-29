import { Link, usePathname } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

const tabs = [
  { href: '/(main)' as const, label: 'Home' },
  { href: '/explore' as const, label: 'Explore' },
];

export default function AppTabs() {
  const pathname = usePathname();

  return (
    <View className="w-full flex-row items-center justify-center p-4">
      <View className="w-full max-w-3xl flex-row items-center justify-center gap-2 rounded-full bg-element px-8 py-2">
        {tabs.map((tab) => {
          const focused =
            tab.href === '/(main)'
              ? pathname === '/' || pathname === '/index'
              : pathname === tab.href;

          return (
            <Link key={tab.href} href={tab.href} replace asChild>
              <Pressable className="active:opacity-70">
                <View
                  className={
                    focused
                      ? 'rounded-2xl bg-selected px-4 py-1'
                      : 'rounded-2xl bg-element px-4 py-1'
                  }>
                  <Text
                    className={
                      focused ? 'text-sm font-semibold text-foreground' : 'text-sm text-muted'
                    }>
                    {tab.label}
                  </Text>
                </View>
              </Pressable>
            </Link>
          );
        })}
      </View>
    </View>
  );
}
