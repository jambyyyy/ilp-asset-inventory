class ApiAppendSlashMiddleware:
    """Treat /api/... requests without a trailing slash as if they had one,
    instead of redirecting (avoids a redirect loop behind the Next.js proxy)."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path_info.startswith("/api/") and not request.path_info.endswith("/"):
            request.path_info += "/"
            request.path += "/"
        return self.get_response(request)