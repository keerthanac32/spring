package com.ecommerce.closetculture.util;

import java.io.File;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

public class AppUtils {

    // ------ for img upload ------------------------------------

    public static String getFilePath(String whichImage, String collName, Long id, String fileName) throws IOException {
        String path = "src\\main\\resources\\static\\img\\" + whichImage + "\\" + collName + "\\" + id;
        Files.createDirectories(Paths.get(path));
        return new File(path).getAbsolutePath() + "\\" + fileName;
    }

    // ------ for img download ------------------------------------

    public static Resource getResourceUrl(String whichImage, String collName, Long id, String fileName)
            throws MalformedURLException {
        String location = "src\\main\\resources\\static\\img\\" + whichImage + "\\" + collName + "\\" + id + "\\"
                + fileName;
        File file = new File(location);

        if (file.exists()) {
            Path path = Paths.get(location);
            return new UrlResource(path.toUri());
        }
        return null;
    }

    // ------ get stock id folder path ------------------------------------

    public static String getIdFolderPath(String whichImage, String collName, Long id) throws IOException {
        String path = "src\\main\\resources\\static\\img\\" + whichImage + "\\" + collName + "\\" + id;
        return new File(path).getAbsolutePath();
    }

    // ------ get colllection folder path ------------------------------------

    public static String getCollectionFolderPath(String whichImage, String collName) {
        return "src/main/resources/static/img/" + whichImage + "/" + collName;
    }

    // ------ delete the sub folder ------------------------------------

    public static void deleteDirectoryRecursively(Path path) throws IOException {
        if (Files.exists(path)) {
            Files.walk(path)
                    .sorted((a, b) -> b.compareTo(a)) // Delete children before parent
                    .forEach(p -> {
                        try {
                            Files.delete(p);
                        } catch (IOException e) {
                            throw new RuntimeException("Failed to delete " + p, e);
                        }
                    });
        }
    }

}
