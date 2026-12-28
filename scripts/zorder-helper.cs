using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

internal static class ZOrderHelper
{
    private static readonly IntPtr HwndBottom = new IntPtr(1);
    private const uint SwpNoSize = 0x0001;
    private const uint SwpNoMove = 0x0002;
    private const uint SwpNoActivate = 0x0010;
    private const uint SwpNoOwnerZOrder = 0x0200;

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool SetWindowPos(
        IntPtr hWnd,
        IntPtr hWndInsertAfter,
        int x,
        int y,
        int cx,
        int cy,
        uint flags);

    [ComImport, Guid("C2CF3110-460E-4FC1-B9D0-8A1C0C9CC4BD")]
    private class DesktopWallpaper { }

    [ComImport, Guid("B92B56A9-8B55-4E14-9A89-0199BBB6F93B"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IDesktopWallpaper
    {
        void SetWallpaper([MarshalAs(UnmanagedType.LPWStr)] string monitor, [MarshalAs(UnmanagedType.LPWStr)] string file);
        [return: MarshalAs(UnmanagedType.LPWStr)]
        string GetWallpaper([MarshalAs(UnmanagedType.LPWStr)] string monitor);
        [return: MarshalAs(UnmanagedType.LPWStr)]
        string GetMonitorDevicePathAt(uint index);
        uint GetMonitorDevicePathCount();
        Rect GetMonitorRECT([MarshalAs(UnmanagedType.LPWStr)] string monitor);
        void SetBackgroundColor(uint color);
        uint GetBackgroundColor();
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct Rect { public int Left, Top, Right, Bottom; }

    [DllImport("user32.dll")]
    private static extern bool SetProcessDPIAware();

    private static int ReadWallpaper(int x, int y)
    {
        SetProcessDPIAware();
        var desktop = (IDesktopWallpaper)new DesktopWallpaper();
        var count = desktop.GetMonitorDevicePathCount();
        for (uint i = 0; i < count; i++)
        {
            var id = desktop.GetMonitorDevicePathAt(i);
            var area = desktop.GetMonitorRECT(id);
            if (x < area.Left || x >= area.Right || y < area.Top || y >= area.Bottom) continue;
            var file = desktop.GetWallpaper(id);
            if (String.IsNullOrEmpty(file))
            {
                var color = desktop.GetBackgroundColor(); // COLORREF is 0x00BBGGRR.
                file = String.Format("#{0:X2}{1:X2}{2:X2}", color & 255, (color >> 8) & 255, (color >> 16) & 255);
            }
            using (var writer = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)))
                writer.Write(file);
            return 0;
        }
        return 1;
    }

    [STAThread]
    private static int Main(string[] args)
    {
        int x, y;
        if (args.Length == 3 && args[0] == "--wallpaper" && int.TryParse(args[1], out x) && int.TryParse(args[2], out y))
        {
            try { return ReadWallpaper(x, y); }
            catch (COMException) { return 2; }
            catch (UnauthorizedAccessException) { return 2; }
        }
        long hwndValue;
        if (args.Length != 1 || !long.TryParse(args[0], out hwndValue) || hwndValue == 0)
        {
            return 1;
        }

        var flags = SwpNoMove | SwpNoSize | SwpNoActivate | SwpNoOwnerZOrder;
        return SetWindowPos(new IntPtr(hwndValue), HwndBottom, 0, 0, 0, 0, flags) ? 0 : 2;
    }
}
