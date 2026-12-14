import { useEffect } from "react";

const SITE_NAME = "StyleKart";

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} – Fashion Store`;
  }, [title]);
}

