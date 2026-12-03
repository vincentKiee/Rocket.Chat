import { FlatList, Pressable, Text as RNText, View } from 'react-native';
import {
	SidebarItem,
	SidebarItemAvatarWrapper,
	SidebarItemBadge,
	SidebarItemCol,
	SidebarItemIcon,
	SidebarItemRow,
	SidebarItemTimestamp,
	SidebarItemTitle,
} from '@rocket.chat/fuselage';

import { AppAvatar } from '../AppAvatar';
import { roomAvatarUrl, type RoomItem } from '../api';
import type { Session } from '../session';
import { measure } from '../layoutDebug';
import { useRooms } from '../useRooms';

type Props = { session: Session; onOpen: (room: RoomItem) => void; onLogout: () => void; onGallery: () => void };

const roomIcon = { c: 'hash', p: 'hashtag-lock', d: 'at', l: 'headset' } as const;

const headerBtn = { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, backgroundColor: '#e4e7ea' } as const;
const headerBtnText = { fontSize: 14, fontWeight: '500' as const, color: '#2f343d' } as const;

function RoomRow({ item, session, onOpen }: { item: RoomItem; session: Session; onOpen: (room: RoomItem) => void }) {
	return (
		<SidebarItem is='div' onClick={() => onOpen(item)} highlighted={item.unread > 0}>
			<SidebarItemAvatarWrapper>
				<AppAvatar url={roomAvatarUrl(session, item)} />
			</SidebarItemAvatarWrapper>
			<SidebarItemIcon icon={roomIcon[item.t]} />
			<SidebarItemCol>
				<SidebarItemRow>
					<SidebarItemTitle unread={item.unread > 0}>{item.title}</SidebarItemTitle>
					<SidebarItemTimestamp>{''}</SidebarItemTimestamp>
				</SidebarItemRow>
			</SidebarItemCol>
			{item.unread > 0 && <SidebarItemBadge variant='primary'>{item.unread}</SidebarItemBadge>}
		</SidebarItem>
	);
}

export function FuselageRooms({ session, onOpen, onLogout, onGallery }: Props) {
	const { rooms, error } = useRooms(session);

	return (
		<View style={{ flex: 1, paddingTop: 64 }}>
			<View style={{ padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
				<RNText style={{ fontSize: 20, fontWeight: '700' }}>Rooms</RNText>
				<View style={{ flexDirection: 'row', gap: 8 }}>
					<Pressable onPress={onGallery} style={headerBtn}>
						<RNText style={headerBtnText}>Components</RNText>
					</Pressable>
					<Pressable onPress={onLogout} style={headerBtn}>
						<RNText style={headerBtnText}>Sign out</RNText>
					</Pressable>
				</View>
			</View>
			{error && <RNText style={{ color: 'crimson', padding: 12 }}>{error}</RNText>}
			{!rooms && !error && <RNText style={{ padding: 12 }}>Loading...</RNText>}
			<FlatList
				onLayout={measure('rooms-list')}
				data={rooms}
				keyExtractor={(r) => r.rid}
				renderItem={({ item }) => (
					<View onLayout={measure('row')}>
						<RoomRow item={item} session={session} onOpen={onOpen} />
					</View>
				)}
			/>
		</View>
	);
}
