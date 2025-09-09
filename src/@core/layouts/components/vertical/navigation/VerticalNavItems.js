// import { useEffect, Fragment, useState } from 'react';
// import { useRouter } from 'next/router';
// import Link from 'next/link';
// import { styled } from '@mui/material/styles';
// import ListItem from '@mui/material/ListItem';
// import ListItemButton from '@mui/material/ListItemButton';
// import ListItemIcon from '@mui/material/ListItemIcon';
// import Typography from '@mui/material/Typography';
// import Collapse from '@mui/material/Collapse';
// import Box from '@mui/material/Box';
// import Icon from 'src/@core/components/icon';
// import { Chip, IconButton } from '@mui/material';
// import { useAuth } from 'src/hooks/authentication/useAuth';
// import { useCart } from 'src/context/CartContext';

// const menuIcons = {
//   "1": "mdi:home-outline",
//   "2": "mdi:cube",
//   "14": "mdi:lightning-bolt-outline",
//   "5": "mdi:cash-check",
//   "6": "mdi:cart-plus",
//   "7": "mdi:shopping",
//   "8": "mdi:package-variant-closed",
//   "9": "mdi:lightning-bolt-outline",
//   "15": "mdi:pulse",
//   "10": "mdi:account-multiple-outline",
//   "11": "mdi:cloud-arrow-up-outline",
//   "12": "mdi:file-outline"
// };



// const menuPath = {
//   "2": [
//     { name: "Products", path: "/products/" }
//   ],
//   "14": [
//     { name: "TrayMinder", path: "/trayMinder/" }
//   ],
//   "5": [
//     { name: "Saved Orders", path: "/sales/orders-without-po/" },
//     { name: "Submitted Orders", path: "/sales/orders-with-po/" },
//     { name: "Create New Order", path: "/sales/bill-facility/" },
//     { name: "Override Requests", path: "/sales/override-requests/" }
//   ],
//   "6": [
//     { name: "Saved Orders", path: "/inventory/savedOrders/" },
//     { name: "Submitted Orders", path: "/inventory/submittedOrders/" },
//     { name: "Create New Order", path: "/inventory/createInventoryOrder/" }
//   ],
//   "7": [
//     { name: "Commission Summary", path: "/report/sales/sales-commission-summary/" },
//     { name: "Order Summary", path: "/report/sales/sales-order-summary/" },
//     { name: "Itemized Sales", path: "/report/sales/itemizedSales/" }
//   ],
//   "8": [
//     { name: "Available For Sale", path: "/report/inventory/availableForSale/" }
//   ],
//   "9": [
//     { name: "Sales Order With Prcing", path: "/report/miscellaneous/salesOrderWithPricing/" },
//     { name: "Sales Order Without Prcing", path: "/report/miscellaneous/salesOrderWithoutPricing/" },
//     { name: "Royalty Report", path: "/report/miscellaneous/royaltyReport/" }
//   ],
//   "15": [
//     { name: "DoctorTrends", path: "/report/doctor/" }
//   ],
//   "10": [
//     { name: "My Distributor", path: "/myteam/mydistributors/" },
//     { name: "My Physicians", path: "/my-doctors/" },
//     { name: "My Facilities", path: "/myteam/myfacilities/" }
//   ],
//   "11": [
//     { name: "Forms", path: "/forms/" }
//   ],
//   "12": [
//     { name: "Resource Center", path: "/resourceCenter/" }
//   ]
// };

// const MenuItemTextWrapper = styled(Box)(({ theme }) => ({
//   width: '100%',
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'space-between',
//   transition: 'opacity .25s ease-in-out',

//   '&.expanded': {
//     fontWeight: 600,
//     color: theme.palette.primary.main
//   }
// }));

// const MenuNavLink = styled(ListItemButton)(({ theme }) => ({
//   width: '100%',
//   marginLeft: theme.spacing(3),
//   borderRadius: theme.shape.borderRadius,
//   '&:hover': {
//     backgroundColor: theme.palette.action.hover
//   },
//   '&.active': {
//     backgroundColor: theme.palette.primary.main,
//     color: theme.palette.common.white
//   }
// }));

// const VerticalNavItems = ({ settings, groupActive, setGroupActive }) => {
//   const router = useRouter();

//   const userData = useAuth()
//   const { cartCounts } = useCart();


//   const menuData = userData?.user?.roleMenu || [];
//   const customMenuAccess = userData?.user?.custom_menu_accessibility || null;


//   const handleGroupClick = (title, path, hasSubMenuItems) => {
//     setGroupActive(prev => {
//       if (prev.includes(title)) {
//         return [];
//       }

//       return hasSubMenuItems ? [title] : [];
//     });

//     if (!hasSubMenuItems && path && path !== "#") {
//       router.push(path);
//     }
//   };

//   const normalizePath = path => path?.replace(/\/$/, "").toLowerCase();


//   const sourceMenu = customMenuAccess ?? menuData;
//   const showAll = !customMenuAccess;


//   const buildDynamicMenuMaps = (menu) => {
//     const icons = {};
//     const paths = {};

//     for (const section of menu) {
//       for (const mainItem of section.menu) {
//         const menuId = String(mainItem.main_menu_id);
//         const menuName = mainItem.main_menu_name;
//         const subItems = mainItem.menu_items || [];

//         icons[menuName] = menuIcons[menuId] || "mdi:help-circle-outline";

//         const allItems = [...subItems, { menu_item_name: menuName }];
//         paths[menuName] = allItems.map(item => {
//           const found = menuPath[menuId]?.find(p => p.name === item.menu_item_name);
//           return {
//             name: item.menu_item_name,
//             path: found?.path || "#"
//           };
//         });
//       }
//     }

//     return { icons, paths };
//   };


//   const { icons: menuIconsMap, paths: menuPathsMap } = buildDynamicMenuMaps(sourceMenu);


//   console.log(sourceMenu, "sourcemenu")
//   const filterActive = (menu = []) =>
//     menu.filter(menuItem => {
//       if (menuItem.isActive !== 1) return false;

//       if (!Array.isArray(menuItem.menu_items) || menuItem.menu_items.length === 0) return true;

//       const activeSubMenus = menuItem.menu_items.filter(sub => sub.isActive === 1);
//       return activeSubMenus.length > 0;
//     });



//   useEffect(() => {
//     if (settings.navCollapsed) {
//       setGroupActive([]);
//       return;
//     }

//     const currentPath = normalizePath(router.asPath);

//     // const sourceMenuItems = (customMenuAccess ?? menuData).flatMap(section => filterActive(section.menu));
//     const sourceMenuItems = (customMenuAccess ?? menuData)?.flatMap(section => filterActive(section?.menu ?? [])
//     );

//     for (let menuItem of sourceMenuItems) {
//       const menuPaths = menuPath[menuItem.main_menu_name] || [];

//       const topLevelPath = menuPaths.find(p => p.name === menuItem.main_menu_name)?.path;
//       const hasActiveTopLevel = topLevelPath && currentPath.startsWith(normalizePath(topLevelPath));

//       const hasActiveChild = menuItem.menu_items.some((subItem) => {
//         const subPath = menuPaths.find(p => p.name === subItem.menu_item_name)?.path;
//         return subPath && currentPath.startsWith(normalizePath(subPath));
//       });

//       if (hasActiveTopLevel || hasActiveChild) {
//         setGroupActive([menuItem.main_menu_name]);
//         break;
//       }
//     }
//   }, [router.asPath, settings.navCollapsed, customMenuAccess, menuData]);


//   return (
//     <Box className="vertical-sidebar">
//       {/* {sourceMenu
//         // .filter((item) => item.menuSection !== 'Training Portal')
//         .filter(section => section.menuSection !== 'Dashboard' && section.menuSection !== 'Training Portal')
//         .map((section) => {
//           if (section.menu.length === 0) return null;

//           const hasSubMenus = filterActive(section.menu).some((menuItem) => menuItem.menu_items.length > 0); */}

//       {sourceMenu
//         .filter(section => section.menuSection !== 'Dashboard' && section.menuSection !== 'Training Portal')
//         .map(section => {
//           const filteredMenus = filterActive(section.menu);

//           if (filteredMenus.length === 0) return null;

//           const hasSubMenus = filteredMenus.some(menuItem => {
//             const subMenus = menuItem.menu_items || [];
//             return subMenus.filter(sub => sub.isActive === 1).length > 0;
//           });

//           return (
//             <Fragment key={section.sectionID}>
//               {/* Section Title */}
//               {/* {hasSubMenus && ( */}
//               {/* <ListItem>
//                 <Link href={section.path || "#"} passHref legacyBehavior>
//                   <Box className="navigation-title">
//                     <Typography
//                       className="menu-title-sec-icon"
//                       variant="caption"
//                       sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
//                     >
//                       <Icon icon="mdi:dots-horizontal" fontSize="1.25rem" />
//                     </Typography>
//                     <Typography
//                       className="menu-title-sec"
//                       variant="caption"
//                       sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
//                     >
//                       {section.menuSection}
//                     </Typography>
//                   </Box>
//                 </Link>
//               </ListItem> */}
//               {filterActive(section.menu).length > 1 ||
//                 filterActive(section.menu).some(menu => filterActive(menu.menu_items || []).length > 0) ? (
//                 <ListItem>
//                   <Box className="navigation-title">
//                     <Typography
//                       className="menu-title-sec-icon"
//                       variant="caption"
//                       sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
//                     >
//                       <Icon icon="mdi:dots-horizontal" fontSize="1.25rem" />
//                     </Typography>
//                     <Typography
//                       className="menu-title-sec"
//                       variant="caption"
//                       sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
//                     >
//                       {section.menuSection}
//                     </Typography>
//                   </Box>
//                 </ListItem>
//               ) : null}
//               {/* )} */}

//               {/* Menu Items */}
//               {/* {section.menu.filter(menuItem => menuItem.isActive === 1).map((menuItem) => { */}

//               {filterActive(section.menu)
//                 // .filter(menuItem => menuItem.main_menu_name !== 'DoctorTrends')
//                 .map((menuItem) => {
//                   const currentPath = normalizePath(router.asPath);
//                   const menuPaths = menuPath[menuItem.main_menu_name] || [];
//                   const topLevelPath = menuPaths.find(p => p.name === menuItem.main_menu_id)?.path || "#";
//                   // const topLevelPath = menuPathsMap[menuItem.main_menu_name]?.find(p => p.name === menuItem.main_menu_name)?.path || "#";
//                   const isActive = topLevelPath && currentPath.startsWith(normalizePath(topLevelPath));
//                   const hasActiveChild = menuItem.menu_items.some((subItem) => {
//                     const subPath = menuPaths.find(p => p.name === subItem.menu_item_name)?.path;
//                     // const subPath = menuPathsMap[menuItem.main_menu_name]?.find(p => p.name === subItem.menu_item_name)?.path || "#";
//                     return subPath && currentPath.startsWith(normalizePath(subPath));
//                   });
//                   // const shouldExpand = groupActive.includes(menuItem.main_menu_name) || hasActiveChild;
//                   const shouldExpand = groupActive.includes(menuItem.main_menu_name);

//                   return (
//                     <Fragment key={menuItem.main_menu_id}>
//                       <ListItem disablePadding sx={{ flexDirection: "column", px: 0 }}>
//                         <ListItemButton
//                           onClick={() => handleGroupClick(menuItem.main_menu_name, topLevelPath, menuItem.menu_items.length > 0)}
//                           // onClick={() => {
//                           //   if (menuItem.menu_items.length === 0) {
//                           //     if (topLevelPath && topLevelPath !== "#") {
//                           //       router.push(topLevelPath);
//                           //     }
//                           //   } else {
//                           //     handleGroupClick(menuItem.main_menu_name, topLevelPath, true);
//                           //   }
//                           // }}
//                           className={shouldExpand ? "expanded" : isActive ? "active" : ""}
//                           sx={{
//                             backgroundColor: isActive ? "primary.main" : "inherit",
//                             color: isActive ? "common.white" : "inherit",
//                             "&:hover": { backgroundColor: "action.hover" }
//                           }}
//                         >
//                           <ListItemIcon>
//                             <Icon
//                               icon={menuIconsMap[menuItem.main_menu_name]}
//                               fontSize="1.25rem"
//                             />
//                           </ListItemIcon>

//                           <MenuItemTextWrapper className={shouldExpand ? "expanded" : ""}>
//                             <Typography noWrap>{menuItem.main_menu_name}</Typography>
//                             {menuItem.menu_items.length > 0 && (
//                               <Icon
//                                 icon={shouldExpand ? "mdi:chevron-down" : "mdi:chevron-right"}
//                                 fontSize="1.125rem"
//                               />
//                             )}
//                           </MenuItemTextWrapper>
//                         </ListItemButton>

//                         {menuItem.menu_items.length > 0 && (
//                           <Collapse in={shouldExpand}>
//                             {/* {menuItem.menu_items.filter(subItem => subItem.isActive === 1).map((subItem) => { */}

//                             {filterActive(menuItem.menu_items).map((subItem) => {
//                               const subPath = menuPaths.find(p => p.name === subItem.menu_item_name)?.path || "#";
//                               const isSubActive = currentPath.startsWith(normalizePath(subPath));
//                               return (
//                                 <ListItem disablePadding key={subItem.menu_item_id}>
//                                   <MenuNavLink
//                                     component={menuItem.menu_items.length > 0 ? "div" : "a"}
//                                     onClick={() => {
//                                       if (subPath && subPath !== "#") {
//                                         router.push(subPath);
//                                       }
//                                     }}
//                                     className={isSubActive ? "active" : ""}
//                                     sx={{
//                                       color: isSubActive ? "primary.main" : "inherit",
//                                       cursor: "pointer",
//                                     }}
//                                   >

//                                     <Typography noWrap sx={{ fontWeight: isSubActive ? 600 : 400 }}>
//                                       {subItem.menu_item_name}
//                                       <Typography variant='span' sx={{ marginLeft: '10px' }}>
//                                         {menuItem.main_menu_name === 'Sales Orders Cases' &&
//                                           subItem.menu_item_name === 'Create New Order' &&
//                                           cartCounts.bill_facility_items > 0 && (
//                                             <Chip
//                                               size="small"
//                                               label={cartCounts.bill_facility_items}
//                                               color="success"
//                                               sx={{
//                                                 ml: 1,
//                                                 height: 22,
//                                                 minWidth: 22,
//                                                 '& .MuiChip-label': { px: 1.5, textTransform: 'capitalize' }
//                                               }}
//                                             />
//                                           )}
//                                         {menuItem.main_menu_name === 'Inventory Orders' &&
//                                           subItem.menu_item_name === 'Create New Order' &&
//                                           cartCounts.inventory_request_items > 0 && (
//                                             <Chip
//                                               size="small"
//                                               label={cartCounts.inventory_request_items}
//                                               color="error"
//                                               sx={{
//                                                 ml: 1,
//                                                 height: 22,
//                                                 minWidth: 22,
//                                                 '& .MuiChip-label': { px: 1.5, textTransform: 'capitalize' }
//                                               }}
//                                             />
//                                           )}
//                                       </Typography>
//                                     </Typography>
//                                   </MenuNavLink>
//                                 </ListItem>
//                               );
//                             })}
//                           </Collapse>
//                         )}
//                       </ListItem>
//                     </Fragment>
//                   );
//                 })}
//             </Fragment>
//           );
//         })}

//       {sourceMenu.filter(item => item.menu.some(m => m.isActive === 1)).some(item => item.menuSection === 'Training Portal' && item.sectionID === 6) && (
//         <Box
//           sx={{
//             mt: 4,
//             px: 2,
//             pb: 2,
//             textAlign: 'center'
//           }}
//         >
//           <Link href="/training-portal" passHref legacyBehavior>
//             <Box className="training-portal" sx={{

//               border: '1px solid',
//               px: 3,
//               py: 2,
//               mt: 6,
//               fontWeight: 600,
//               textTransform: 'capitalize',
//               display: 'inline-block',
//               cursor: 'pointer',
//               '&:hover': {
//                 backgroundColor: 'rgba(30, 30, 30, 0.08)',
//               },
//             }}>
//               <IconButton sx={{ color: "text.secondary" }}>
//                 <Icon icon='mdi:lifebuoy'></Icon>
//               </IconButton>

//               <Typography sx={{ fontSize: '15px' }}
//                 component="a"
//               >
//                 Training portal
//               </Typography>
//             </Box>
//           </Link>
//         </Box>
//       )}
//     </Box>
//   );
// }

// export default VerticalNavItems;



import { useEffect, Fragment } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { styled } from '@mui/material/styles';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Typography from '@mui/material/Typography';
import Collapse from '@mui/material/Collapse';
import Box from '@mui/material/Box';
import Icon from 'src/@core/components/icon';
import { Chip, IconButton } from '@mui/material';
import { useAuth } from 'src/hooks/authentication/useAuth';
import { useCart } from 'src/context/CartContext';

const menuIcons = {
  "1": "mdi:home-outline",
  "2": "mdi:cube",
  "14": "mdi:lightning-bolt-outline",
  "5": "mdi:cash-check",
  "6": "mdi:cart-plus",
  "7": "mdi:shopping",
  "8": "mdi:package-variant-closed",
  "9": "mdi:lightning-bolt-outline",
  "15": "mdi:pulse",
  "10": "mdi:account-multiple-outline",
  "11": "mdi:cloud-arrow-up-outline",
  "12": "mdi:file-outline",
  "16": "mdi:grid-large",
  "17": "mdi:earth"
};


// const menuPath = {
//   "1": [{ name: "1", path: "/dashboards/analytics/" }],
//   "2": [{ name: "2", path: "/products/" }],
//   "14": [{ name: "14", path: "/trayMinder/" }],
//   "5": [
//     { name: "1", path: "/sales/orders-without-po/" },
//     { name: "2", path: "/sales/orders-with-po/" },
//     { name: "13", path: "/sales/bill-facility/" },
//     { name: "17", path: "/sales/override-requests/" }
//   ],
//   "6": [
//     { name: "3", path: "/inventory/savedOrders/" },
//     { name: "4", path: "/inventory/submittedOrders/" },
//     { name: "14", path: "/inventory/createInventoryOrder/" }
//   ],
//   "7": [
//     { name: "5", path: "/report/sales/sales-commission-summary/" },
//     { name: "6", path: "/report/sales/sales-order-summary/" },
//     { name: "16", path: "/report/sales/itemizedSales/" }
//   ],
//   "8": [{ name: "7", path: "/report/inventory/availableForSale/" }],
//   "9": [
//     { name: "8", path: "/report/miscellaneous/salesOrderWithPricing/" },
//     { name: "9", path: "/report/miscellaneous/salesOrderWithoutPricing/" },
//     { name: "15", path: "/report/miscellaneous/royaltyReport/" }
//   ],
//   "15": [{ name: "15", path: "/report/doctor/" }],
//   "10": [
//     { name: "10", path: "/myteam/mydistributors/" },
//     { name: "11", path: "/my-doctors/" },
//     { name: "12 Facilities", path: "/myteam/myfacilities/" }
//   ],
//   "11": [{ name: "11", path: "/forms/" }],
//   "12": [{ name: "12", path: "/resourceCenter/" }],
//   "16": [{ name: "16", path: "/product-category-dashboard/" }],
//   "17": [{ name: "17", path: "/national-account-dashboard/" }],
// };


const menuPath = {
  "1": [{ name: "1", path: "/dashboards/analytics/" }],
  "2": [{ name: "2", path: "/products/" }],
  "14": [{ name: "14", path: "/tray-minder/" }],
  "5": [
    { name: "13", path: "/sales/bill-facility/" },
    { name: "1", path: "/sales/orders-without-po/" },
    { name: "2", path: "/sales/orders-with-po/" },
    { name: "17", path: "/sales/override-requests/" }
  ],
  "6": [
    { name: "14", path: "/request-inventory/" },
    { name: "3", path: "/inventory/saved-orders/" },
    { name: "4", path: "/inventory/submitted-orders/" },
  ],
  "7": [
    { name: "5", path: "/report/sales/sales-commission-summary/" },
    { name: "6", path: "/report/sales/sales-order-summary/" },
    { name: "16", path: "/report/itemized-sales/" }
  ],
  "8": [{ name: "7", path: "/report/inventory/available-for-sales/" }],
  "9": [
    { name: "8", path: "/report/sales-orders-with-pricing/" },
    { name: "9", path: "/report/sales-orders-without-pricing/" },
    { name: "15", path: "/reports/royalty-report/" }
  ],
  "15": [{ name: "15", path: "/report/doctor/" }],
  "10": [
    { name: "10", path: "/myteam/mydistributors/" },
    { name: "11", path: "/my-doctors/" },
    { name: "12", path: "/myteam/myfacilities/" }
  ],
  "11": [{ name: "11", path: "/forms/" }],
  "12": [{ name: "12", path: "/resource-center/" }],
  "16": [{ name: "16", path: "/product-category-dashboard/" }],
  "17": [{ name: "17", path: "/national-account-dashboard/" }],
};

const MenuItemTextWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  transition: 'opacity .25s ease-in-out',
  '&.expanded': {
    fontWeight: 600,
    color: theme.palette.primary.main
  }
}));

const MenuNavLink = styled(ListItemButton)(({ theme }) => ({
  width: '100%',
  marginLeft: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  '&:hover': { backgroundColor: theme.palette.action.hover },
  '&.active': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.common.white
  }
}));

const VerticalNavItems = ({ settings, groupActive, setGroupActive }) => {
  const router = useRouter();
  const userData = useAuth();
  const { cartCounts } = useCart();

  const sourceMenu = userData?.user?.custom_menu_accessibility ?? userData?.user?.roleMenu ?? [];

  const normalizePath = path => path?.replace(/\/$/, "").toLowerCase();

  const filterActive = (menu = []) => menu.filter(menuItem => {
    // Show main menu if:
    // 1. main menu is active
    // 2. OR any of its submenu items are active
    const hasActiveSubItems = Array.isArray(menuItem.menu_items) && menuItem.menu_items.some(sub => sub.isActive === 1);
    return menuItem.isActive === 1 || hasActiveSubItems;
    // menu.filter(menuItem => {
    //   if (menuItem.isActive !== 1) return false;
    //   if (!Array.isArray(menuItem.menu_items) || menuItem.menu_items.length === 0) return true;
    //   return menuItem.menu_items.some(sub => sub.isActive === 1);
  });

  // const buildDynamicMenuMaps = (menu) => {
  //   const icons = {};
  //   const paths = {};

  //   for (const section of menu) {
  //     for (const mainItem of section.menu) {
  //       const id = String(mainItem.main_menu_id);
  //       const subItems = mainItem.menu_items || [];
  //       icons[id] = menuIcons[id] || "mdi:help-circle-outline";
  //       paths[id] = [...subItems, { menu_item_name: mainItem.main_menu_name }].map(item => {
  //         const match = menuPath[id]?.find(p => parseInt(p.name) === parseInt(item.menu_item_id));
  //         console.log(match, "subPath")
  //         return { name: item.menu_item_id, path: match?.path || "#" };
  //       });
  //     }
  //   }
  //   return { icons, paths };
  // };


  // const buildDynamicMenuMaps = (menu) => {
  //   const icons = {};
  //   const paths = {};

  //   for (const section of menu) {
  //     for (const mainItem of section.menu) {
  //       const mainId = String(mainItem.main_menu_id);
  //       const subItems = mainItem.menu_items || [];

  //       icons[mainId] = menuIcons[mainId] || "mdi:help-circle-outline";

  //       const mappedPaths = [];

  //       if (subItems.length > 0) {
  //         for (const item of subItems) {
  //           const match = menuPath[mainId]?.find(p => parseInt(p.name) === item.menu_item_id);
  //           mappedPaths.push({
  //             name: item.menu_item_name,
  //             id: item.menu_item_id,
  //             path: match?.path || "#"
  //           });
  //         }
  //       } else {
  //         const match = menuPath[mainId]?.find(p => parseInt(p.name) === mainItem.main_menu_id);
  //         mappedPaths.push({
  //           name: mainItem.main_menu_name,
  //           id: mainItem.main_menu_id,
  //           path: match?.path || "#"
  //         });
  //       }

  //       paths[mainId] = mappedPaths;
  //     }
  //   }

  //   return { icons, paths };
  // };

  const buildDynamicMenuMaps = (menu) => {
    const icons = {};
    const paths = {};

    for (const section of menu) {
      for (const mainItem of section.menu) {
        const mainId = String(mainItem.main_menu_id);
        const subItems = mainItem.menu_items || [];

        icons[mainId] = menuIcons[mainId] || "mdi:help-circle-outline";

        const mappedPaths = [];

        if (subItems.length > 0) {
          for (const item of subItems) {
            const match = menuPath[mainId]?.find(
              p => parseInt(p.name) === parseInt(item.menu_item_id)
            );
            mappedPaths.push({
              name: item.menu_item_name,
              id: item.menu_item_id,
              path: match?.path || "#"
            });
          }
        } else {
          // Only fallback to main_menu_id path if there are no submenu items
          const match = menuPath[mainId]?.find(
            p => parseInt(p.name) === parseInt(mainItem.main_menu_id)
          );
          mappedPaths.push({
            name: mainItem.main_menu_name,
            id: mainItem.main_menu_id,
            path: match?.path || "#"
          });
        }

        paths[mainId] = mappedPaths;
      }
    }

    return { icons, paths };
  };

  const { icons: menuIconsMap, paths: menuPathsMap } = buildDynamicMenuMaps(sourceMenu);

  useEffect(() => {
    if (settings.navCollapsed) {
      setGroupActive([]);
      return;
    }

    const currentPath = normalizePath(router.asPath);

    const activeMenuItems = sourceMenu.flatMap(section => filterActive(section.menu));

    for (let menuItem of activeMenuItems) {
      const id = String(menuItem.main_menu_id);
      const paths = menuPathsMap[id] || [];

      // const topLevelPath = paths.find(p => p.name === menuItem.main_menu_name)?.path;
      const topLevelPath = paths.find(p => parseInt(p.id) === menuItem.main_menu_id)?.path;

      const isTopLevelActive = topLevelPath && currentPath.startsWith(normalizePath(topLevelPath));

      // const hasActiveChild = menuItem.menu_items?.some(sub => {
      //   const subPath = paths.find(p => parseInt(p.name) === parseInt(sub.menu_item_id))?.path;
      //   console.log(subPath, "subPath")
      //   console.log(currentPath, "currentPath")
      //   return subPath && currentPath.startsWith(normalizePath(subPath));
      // });

      const hasActiveChild = menuItem.menu_items?.some(sub => {
        const subPath = paths.find(p => parseInt(p.id) === sub.menu_item_id)?.path;
        return subPath && currentPath.startsWith(normalizePath(subPath));
      });

      if (isTopLevelActive || hasActiveChild) {
        setGroupActive([menuItem.main_menu_name]);
        break;
      }
    }
  }, [router.asPath, settings.navCollapsed, sourceMenu]);

  const handleTrainingPortalClick = async (e) => {
    await userData.loginTrainingPortal()
  }

  return (
    <Box className="vertical-sidebar">
      {sourceMenu
        .filter(section => section.menuSection !== 'Dashboard' && section.menuSection !== 'Training Portal').sort((a, b) => {
          if (a.sortID === 1) return -1
          if (b.sortID === 1) return 1
          return a.sortID - b.sortID
        })
        .map(section => {
          const menus = filterActive(section.menu);
          if (menus.length === 0) return null;

          return (
            <Fragment key={section.sectionID}>
              {['Orders', 'Reports', 'Other'].includes(section.menuSection) && (
                <ListItem>
                  <Box className="navigation-title">
                    <Typography className="menu-title-sec-icon" variant="caption" sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}>
                      <Icon icon="mdi:dots-horizontal" fontSize="1.25rem" />
                    </Typography>
                    <Typography className="menu-title-sec" variant="caption" sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}>
                      {section.menuSection}
                    </Typography>
                  </Box>
                </ListItem>
              )}

              {menus
                .filter(menuItem => menuItem.main_menu_name !== 'Doctor Trends')
                .map(menuItem => {
                  const id = String(menuItem.main_menu_id);
                  const paths = menuPathsMap[id] || [];
                  const currentPath = normalizePath(router.asPath);

                  const topLevelPath = paths.find(p => p.name === menuItem.main_menu_name)?.path || "#";
                  const isActive = currentPath.startsWith(normalizePath(topLevelPath));
                  const shouldExpand = groupActive.includes(menuItem.main_menu_name);
                  return (
                    <Fragment key={id}>
                      <ListItem disablePadding sx={{ flexDirection: "column", px: 0 }}>
                        <ListItemButton
                          onClick={() => {
                            if (menuItem.menu_items.length > 0) {
                              setGroupActive(prev => prev.includes(menuItem.main_menu_name) ? [] : [menuItem.main_menu_name]);
                            } else if (topLevelPath && topLevelPath !== "#") {
                              router.push(topLevelPath);
                            }
                          }}
                          className={shouldExpand ? "expanded" : isActive ? "active" : ""}
                          sx={{
                            backgroundColor: isActive ? "primary.main" : "inherit",
                            color: isActive ? "common.white" : "inherit"
                          }}
                        >
                          <ListItemIcon>
                            <Icon icon={menuIconsMap[id]} fontSize="1.25rem" />
                          </ListItemIcon>
                          <MenuItemTextWrapper className={shouldExpand ? "expanded" : ""}>
                            <Typography noWrap>{menuItem.main_menu_name}</Typography>
                            {menuItem.menu_items.length > 0 && (
                              <Icon icon={shouldExpand ? "mdi:chevron-down" : "mdi:chevron-right"} fontSize="1.125rem" />
                            )}
                          </MenuItemTextWrapper>
                        </ListItemButton>

                        {/* {menuItem.menu_items.length > 0 && (
                          <Collapse in={shouldExpand}>
                            {filterActive(menuItem.menu_items)
                              .map(subItem => {
                                // const subPath = paths.find(p => p.name === subItem.menu_item_name)?.path || "#";
                                const subPath = paths.find(p => parseInt(p.id) === subItem.menu_item_id)?.path || "#";

                                const isSubActive = currentPath.startsWith(normalizePath(subPath));
                                return (

                                  <ListItem disablePadding key={subItem.menu_item_id}>
                                    <MenuNavLink
                                      onClick={() => subPath !== "#" && router.push(subPath)}
                                      className={isSubActive ? "active" : ""}
                                      sx={{ color: isSubActive ? "primary.main" : "inherit", cursor: "pointer" }}
                                    >
                                      <Typography noWrap sx={{ fontWeight: isSubActive ? 600 : 400 }}>
                                        {subItem.menu_item_name}
                                        {((menuItem.main_menu_id === 5 && subItem.menu_item_id === 13) && cartCounts.bill_facility_items > 0) && (
                                          <Chip size="small" label={cartCounts.bill_facility_items} color="success" sx={{ ml: 1, height: 22, minWidth: 22 }} />
                                        )}
                                        {((menuItem.main_menu_id === 6 && subItem.menu_item_id === 14)
                                          && cartCounts.inventory_request_items > 0) && (
                                            <Chip size="small" label={cartCounts.inventory_request_items} color="error" sx={{ ml: 1, height: 22, minWidth: 22 }} />
                                          )}
                                      </Typography>
                                    </MenuNavLink>
                                  </ListItem>
                                );
                              })}
                          </Collapse>
                        )} */}
                        {/* {menuItem.menu_items.length > 0 && (
                          <Collapse in={shouldExpand}>
                            {filterActive(menuItem.menu_items)
                              .sort((a, b) => {
                                // For Bill Facility Order menu (main_menu_id = 5, Create New Order = id 13)
                                if (menuItem.main_menu_id === 5) {
                                  if (a.menu_item_id === 13) return -1;
                                  if (b.menu_item_id === 13) return 1;
                                }
                                // For Inventory Order menu (main_menu_id = 6, Create New Inventory Order = id 14)
                                if (menuItem.main_menu_id === 6) {
                                  if (a.menu_item_id === 14) return -1;
                                  if (b.menu_item_id === 14) return 1;
                                }
                                return 0; // keep existing order otherwise
                              })
                              .map(subItem => {
                                const subPath = paths.find(p => parseInt(p.id) === subItem.menu_item_id)?.path || "#";
                                const isSubActive = currentPath.startsWith(normalizePath(subPath));

                                return (
                                  <ListItem disablePadding key={subItem.menu_item_id}>
                                    <MenuNavLink
                                      onClick={() => subPath !== "#" && router.push(subPath)}
                                      className={isSubActive ? "active" : ""}
                                      sx={{ color: isSubActive ? "primary.main" : "inherit", cursor: "pointer" }}
                                    >
                                      <Typography noWrap sx={{ fontWeight: isSubActive ? 600 : 400 }}>
                                        {subItem.menu_item_name}
                                        {((menuItem.main_menu_id === 5 && subItem.menu_item_id === 13) &&
                                          cartCounts.bill_facility_items > 0) && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.bill_facility_items}
                                              color="success"
                                              sx={{ ml: 1, height: 22, minWidth: 22 }}
                                            />
                                          )}
                                        {((menuItem.main_menu_id === 6 && subItem.menu_item_id === 14) &&
                                          cartCounts.inventory_request_items > 0) && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.inventory_request_items}
                                              color="error"
                                              sx={{ ml: 1, height: 22, minWidth: 22 }}
                                            />
                                          )}
                                      </Typography>
                                    </MenuNavLink>
                                  </ListItem>
                                );
                              })}
                          </Collapse>
                        )} */}
                        {menuItem.menu_items.length > 0 && (
                          <Collapse in={shouldExpand}>
                            {filterActive(menuItem.menu_items)
                              .sort((a, b) => {
                                if (menuItem.main_menu_id === 5) {
                                  if (a.menu_item_id === 13) return -1;
                                  if (b.menu_item_id === 13) return 1;
                                }
                                if (menuItem.main_menu_id === 6) {
                                  if (a.menu_item_id === 14) return -1;
                                  if (b.menu_item_id === 14) return 1;
                                }
                                return 0;
                              })
                              .map(subItem => {
                                const subPath = paths.find(p => parseInt(p.id) === subItem.menu_item_id)?.path || "#";
                                const isSubActive = currentPath.startsWith(normalizePath(subPath));
                                // 🔹 Custom renaming logic
                                let displayName = subItem.menu_item_name;
                                if (menuItem.main_menu_id === 5) {
                                  if (subItem.menu_item_id === 13) displayName = "Create New Case";   // Create New Order → Create New Case
                                  if (subItem.menu_item_id === 1) displayName = "Saved Cases";       // Saved Orders → Saved Cases
                                  if (subItem.menu_item_id === 2) displayName = "Submitted Cases";
                                }
                                return (
                                  <ListItem disablePadding key={subItem.menu_item_id}>
                                    <MenuNavLink
                                      onClick={() => subPath !== "#" && router.push(subPath)}
                                      className={isSubActive ? "active" : ""}
                                      sx={{ color: isSubActive ? "primary.main" : "inherit", cursor: "pointer" }}
                                    >
                                      <Typography noWrap sx={{ fontWeight: isSubActive ? 600 : 400 }}>
                                        {displayName}
                                        {((menuItem.main_menu_id === 5 && subItem.menu_item_id === 13) &&
                                          cartCounts.bill_facility_items > 0) && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.bill_facility_items}
                                              color="success"
                                              sx={{ ml: 1, height: 22, minWidth: 22 }}
                                            />
                                          )}
                                        {((menuItem.main_menu_id === 6 && subItem.menu_item_id === 14) &&
                                          cartCounts.inventory_request_items > 0) && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.inventory_request_items}
                                              color="error"
                                              sx={{ ml: 1, height: 22, minWidth: 22 }}
                                            />
                                          )}
                                      </Typography>
                                    </MenuNavLink>
                                  </ListItem>
                                );
                              })}
                          </Collapse>
                        )}

                      </ListItem>
                    </Fragment>
                  );
                })}
            </Fragment>
          );
        })}
      {sourceMenu.filter(item => item.menu.some(m => m.isActive === 1)).some(item => item.menuSection === 'Training Portal' && item.sectionID === 6) && (
        <Box
          sx={{
            mt: 4,
            px: 2,
            pb: 2,
            textAlign: 'center'
          }}
        >
          <Box
            className="training-portal"
            onClick={(e) => handleTrainingPortalClick(e)}
            sx={{
              border: '1px solid',
              px: 3,
              py: 2,
              mt: 6,
              fontWeight: 600,
              textTransform: 'capitalize',
              display: 'inline-block',
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: 'rgba(30, 30, 30, 0.08)',
              },
            }}
          >
            <IconButton sx={{ color: "text.secondary" }}>
              <Icon icon='mdi:lifebuoy' />
            </IconButton>

            <Typography sx={{ fontSize: '15px' }}>
              Training portal
            </Typography>
          </Box>
        </Box>
      )}
    </Box >
  );
};

export default VerticalNavItems;

